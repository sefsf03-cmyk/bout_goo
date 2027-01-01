import os
import re
import json
import time
import base64
import asyncio
import logging
from datetime import datetime, timezone
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    ContextTypes,
    filters,
)
import httpx

# ============================================================
# 1. الإعدادات من متغيرات بيئة Railway
# ============================================================
TELEGRAM_TOKEN = os.getenv("TELEGRAM_TOKEN", "").strip()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "").strip()
OPENROUTER_MODELS = [
    m.strip()
    for m in os.getenv(
        "OPENROUTER_MODELS",
        "deepseek/deepseek-chat,qwen/qwen-2.5-coder-32b-instruct,meta-llama/llama-3.3-70b-instruct:free",
    ).split(",")
    if m.strip()
]

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile").strip()

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "").strip()
GITHUB_REPO = os.getenv("GITHUB_REPO", "").strip()  # username/repo
GITHUB_BRANCH = os.getenv("GITHUB_BRANCH", "dev").strip()

PROBE_INTERVAL_HOURS = float(os.getenv("PROBE_INTERVAL_HOURS", "12"))
PROBE_INTERVAL_SEC = int(PROBE_INTERVAL_HOURS * 3600)

# ============================================================
# 2. المزودون والأدوار
# ============================================================
PROVIDERS = {
    "gemini": {
        "url": "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        "key": GEMINI_API_KEY,
        "model": GEMINI_MODEL,
    },
    "openrouter": {
        "url": "https://openrouter.ai/api/v1/chat/completions",
        "key": OPENROUTER_API_KEY,
        "models": OPENROUTER_MODELS,
    },
    "groq": {
        "url": "https://api.groq.com/openai/v1/chat/completions",
        "key": GROQ_API_KEY,
        "model": GROQ_MODEL,
    },
}

ORIGINAL_ROLES = {
    "manager": "gemini",
    "supervisor": "openrouter",
    "worker": "groq",
}

STATE_FILE = "runtime_state.json"
STATE = {
    "admin_chat_id": None,
    "roles": dict(ORIGINAL_ROLES),
    "temp_substitutions": {},  # role -> {"from": prov, "to": prov, "since": ts}
    "provider_status": {
        "gemini": {"ok": True, "error": "", "next_probe": 0},
        "openrouter": {"ok": True, "error": "", "next_probe": 0},
        "groq": {"ok": True, "error": "", "next_probe": 0},
    },
    "unreviewed_tasks": [],
    "interrupted_workload": [],
    "system_state": "idle",  # idle | running | paused_quota | resuming
    "auto_resume": True,
}

logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO,
)
logger = logging.getLogger("AgentEnv")


def load_state():
    global STATE
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE, "r", encoding="utf-8") as f:
                loaded = json.load(f)
                for k, v in loaded.items():
                    if k == "provider_status" and isinstance(v, dict):
                        for p in STATE["provider_status"]:
                            if p in v:
                                STATE["provider_status"][p].update(v[p])
                    else:
                        STATE[k] = v
        except Exception as e:
            logger.warning(f"Failed to load state: {e}")


def save_state():
    try:
        with open(STATE_FILE, "w", encoding="utf-8") as f:
            json.dump(STATE, f, ensure_ascii=False, indent=2)
    except Exception as e:
        logger.warning(f"Failed to save state: {e}")


# ============================================================
# 3. أدوات مساعدة
# ============================================================
def now_ts() -> int:
    return int(time.time())


def iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def extract_json(text: str):
    text = text.strip()
    try:
        return json.loads(text)
    except Exception:
        pass
    m = re.search(r"\{.*\}", text, re.DOTALL)
    if m:
        try:
            return json.loads(m.group(0))
        except Exception:
            pass
    return None


def clean_code_block(text: str) -> str:
    text = text.strip()
    m = re.search(r"```(?:[a-zA-Z0-9_+-]+)?\n(.*?)```", text, re.DOTALL)
    if m:
        return m.group(1).strip()
    return text


async def notify_admin(context_or_app, text: str, reply_markup=None):
    chat_id = STATE.get("admin_chat_id")
    if not chat_id:
        return
    try:
        bot = getattr(context_or_app, "bot", None)
        if bot is None and hasattr(context_or_app, "bot"):
            bot = context_or_app.bot
        if bot is None:
            return
        await bot.send_message(
            chat_id=chat_id,
            text=text[:4000],
            reply_markup=reply_markup,
            disable_web_page_preview=True,
        )
    except Exception as e:
        logger.error(f"notify_admin error: {e}")


# ============================================================
# 4. GitHub API (httpx فقط، بدون مكتبات إضافية)
# ============================================================
GH_API = "https://api.github.com"


def gh_headers():
    return {
        "Authorization": f"Bearer {GITHUB_TOKEN}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }


def gh_ready() -> bool:
    return bool(GITHUB_TOKEN and GITHUB_REPO and "/" in GITHUB_REPO)


async def gh_ensure_branch():
    if not gh_ready():
        return
    async with httpx.AsyncClient(timeout=30) as client:
        # جلب SHA الخاص بالفرع الافتراضي
        r = await client.get(
            f"{GH_API}/repos/{GITHUB_REPO}/git/ref/heads/{GITHUB_BRANCH}",
            headers=gh_headers(),
        )
        if r.status_code == 200:
            return
        # إن لم يوجد الفرع، ننشئه من الفرع الافتراضي
        repo_info = await client.get(
            f"{GH_API}/repos/{GITHUB_REPO}", headers=gh_headers()
        )
        repo_info.raise_for_status()
        default_branch = repo_info.json().get("default_branch", "main")
        ref_r = await client.get(
            f"{GH_API}/repos/{GITHUB_REPO}/git/ref/heads/{default_branch}",
            headers=gh_headers(),
        )
        ref_r.raise_for_status()
        sha = ref_r.json()["object"]["sha"]
        create_r = await client.post(
            f"{GH_API}/repos/{GITHUB_REPO}/git/refs",
            headers=gh_headers(),
            json={"ref": f"refs/heads/{GITHUB_BRANCH}", "sha": sha},
        )
        if create_r.status_code not in (201, 422):
            create_r.raise_for_status()


async def gh_get_file(path: str, branch: str = None):
    if not gh_ready():
        return None, None
    branch = branch or GITHUB_BRANCH
    url = f"{GH_API}/repos/{GITHUB_REPO}/contents/{path}?ref={branch}"
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.get(url, headers=gh_headers())
    if r.status_code == 404:
        return None, None
    r.raise_for_status()
    data = r.json()
    content = base64.b64decode(data["content"]).decode("utf-8", errors="replace")
    return content, data["sha"]


async def gh_put_file(path: str, content: str, message: str, branch: str = None):
    if not gh_ready():
        return None
    branch = branch or GITHUB_BRANCH
    await gh_ensure_branch()
    _, sha = await gh_get_file(path, branch)
    url = f"{GH_API}/repos/{GITHUB_REPO}/contents/{path}"
    payload = {
        "message": message,
        "content": base64.b64encode(content.encode("utf-8")).decode("utf-8"),
        "branch": branch,
    }
    if sha:
        payload["sha"] = sha
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.put(url, headers=gh_headers(), json=payload)
    if r.status_code >= 400:
        raise RuntimeError(f"GitHub PUT {path} failed: {r.status_code} {r.text[:200]}")
    return r.json()


async def gh_check() -> tuple[bool, str]:
    if not gh_ready():
        return False, "GITHUB_TOKEN أو GITHUB_REPO غير مهيأ"
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            r = await client.get(
                f"{GH_API}/repos/{GITHUB_REPO}", headers=gh_headers()
            )
        return r.status_code == 200, f"HTTP {r.status_code}"
    except Exception as e:
        return False, str(e)


async def save_checkpoint_to_github(message: str):
    if not gh_ready():
        return
    try:
        await gh_ensure_branch()
        payload = {
            "timestamp": iso_now(),
            "roles": STATE["roles"],
            "original_roles": ORIGINAL_ROLES,
            "temp_substitutions": STATE["temp_substitutions"],
            "provider_status": STATE["provider_status"],
            "system_state": STATE["system_state"],
            "unreviewed_tasks": STATE["unreviewed_tasks"],
            "interrupted_workload": STATE["interrupted_workload"],
        }
        await gh_put_file(
            ".ai/state.json",
            json.dumps(payload, ensure_ascii=False, indent=2),
            f"AUTO-STATE: {message}",
        )
        old_log, _ = await gh_get_file(".ai/logs.md")
        log_line = f"\n- [{iso_now()}] {message}\n"
        await gh_put_file(
            ".ai/logs.md",
            (old_log or "# Agent Logs\n") + log_line,
            f"AUTO-LOG: {message[:60]}",
        )
    except Exception as e:
        logger.error(f"save_checkpoint error: {e}")


# ============================================================
# 5. قراءة الروابط عبر Jina Reader
# ============================================================
async def fetch_url_text(url: str) -> str:
    try:
        async with httpx.AsyncClient(timeout=60, follow_redirects=True) as client:
            r = await client.get(f"https://r.jina.ai/{url}")
        if r.status_code == 200:
            return r.text[:15000]
        return f"[تعذر قراءة الرابط: HTTP {r.status_code}]"
    except Exception as e:
        return f"[خطأ في قراءة الرابط: {e}]"


# ============================================================
# 6. استدعاء النماذج وإدارة التوقف
# ============================================================
async def _post_chat(provider: str, model: str, messages: list, max_tokens=None):
    prov = PROVIDERS[provider]
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {prov['key']}",
    }
    if provider == "openrouter":
        headers["HTTP-Referer"] = "https://t.me"
        headers["X-Title"] = "Telegram Multi-Agent Bot"
    payload = {"model": model, "messages": messages}
    if max_tokens:
        payload["max_tokens"] = max_tokens
    async with httpx.AsyncClient(timeout=120) as client:
        r = await client.post(prov["url"], headers=headers, json=payload)
    return r


def _is_quota_or_rate_error(status_code: int, body: str) -> bool:
    b = body.lower()
    return (
        status_code == 429
        or "quota" in b
        or "rate limit" in b
        or "insufficient" in b
        or "credit" in b
    )


async def call_provider_direct(provider: str, messages: list, context=None, max_tokens=None) -> str:
    prov = PROVIDERS[provider]
    if not prov.get("key") or "ضع_" in prov.get("key", ""):
        raise RuntimeError(f"مفتاح {provider} غير مهيأ")

    if provider == "openrouter":
        last_err = ""
        for model in prov["models"]:
            try:
                r = await _post_chat("openrouter", model, messages, max_tokens=max_tokens)
                body = r.text
                if r.status_code < 400:
                    data = r.json()
                    return data["choices"][0]["message"]["content"]
                last_err = f"{model}: HTTP {r.status_code} {body[:160]}"
                # إذا كان خطأ نموذج غير متوفر أو حد، نجرب النموذج التالي داخل OpenRouter
                if r.status_code in (400, 404, 429, 500, 502, 503) or _is_quota_or_rate_error(r.status_code, body):
                    continue
                raise RuntimeError(last_err)
            except Exception as e:
                last_err = f"{model}: {e}"
                continue
        raise RuntimeError(f"كل نماذج OpenRouter فشلت: {last_err}")

    model = prov["model"]
    r = await _post_chat(provider, model, messages, max_tokens=max_tokens)
    body = r.text
    if r.status_code < 400:
        data = r.json()
        return data["choices"][0]["message"]["content"]
    raise RuntimeError(f"HTTP {r.status_code}: {body[:300]}")


async def call_role(role: str, messages: list, context=None, max_tokens=None) -> str:
    provider = STATE["roles"][role]
    try:
        res = await call_provider_direct(provider, messages, context=context, max_tokens=max_tokens)
        STATE["provider_status"][provider]["ok"] = True
        STATE["provider_status"][provider]["error"] = ""
        save_state()
        return res
    except Exception as e:
        reason = str(e)
        logger.error(f"Provider {provider} (role {role}) error: {reason}")
        await handle_provider_down(provider, role, reason, context)
        raise


async def handle_provider_down(provider: str, role: str, reason: str, context=None):
    was_ok = STATE["provider_status"][provider]["ok"]
    STATE["provider_status"][provider]["ok"] = False
    STATE["provider_status"][provider]["error"] = reason[:300]
    STATE["provider_status"][provider]["next_probe"] = now_ts() + PROBE_INTERVAL_SEC
    STATE["system_state"] = "paused_quota"
    save_state()

    if provider == "openrouter":
        # حفظ فوري + منع أي استبدال تلقائي
        await save_checkpoint_to_github("OpenRouter down: auto-save all work")
        msg = (
            f"⚠️ توقف OpenRouter (المشرف البرمجي)\n"
            f"السبب: {reason[:200]}\n\n"
            f"💾 تم حفظ العمل الحالي في GitHub (فرع `{GITHUB_BRANCH}`).\n"
            f"📌 المهام غير المراجعة: {len(STATE['unreviewed_tasks'])}\n"
            f"⏳ لن يُستبدل تلقائياً؛ سيتم فحصه كل {PROBE_INTERVAL_HOURS:g} ساعة."
        )
        await notify_admin(context, msg)
        return

    # Gemini أو Groq: عرض أزرار اختيار بديل مؤقت
    if not was_ok:
        return
    candidates = [p for p in ("gemini", "openrouter", "groq") if p != provider]
    buttons = []
    for cand in candidates:
        if STATE["provider_status"][cand]["ok"]:
            buttons.append(
                InlineKeyboardButton(
                    f"تعيين {cand} بديلاً مؤقتاً",
                    callback_data=f"sub:{role}:{provider}:{cand}",
                )
            )
    buttons.append(
        InlineKeyboardButton("إيقاف مؤقت حتى العودة", callback_data="sub:pause")
    )
    kb = InlineKeyboardMarkup([[b] for b in buttons])
    await save_checkpoint_to_github(f"{provider} down")
    msg = (
        f"⚠️ توقف {provider} (دور: {role})\n"
        f"السبب: {reason[:200]}\n\n"
        f"اختر من يستلم الدور مؤقتاً (سيعمل بدورين) أو انتظر العودة:"
    )
    await notify_admin(context, msg, reply_markup=kb)


async def probe_provider(provider: str) -> bool:
    try:
        await call_provider_direct(
            provider,
            [{"role": "user", "content": "OK"}],
            max_tokens=1,
        )
        return True
    except Exception as e:
        STATE["provider_status"][provider]["error"] = str(e)[:200]
        return False


# ============================================================
# 7. الفحص الدوري كل 12 ساعة والاستئناف الهجين
# ============================================================
async def probe_and_resume_loop(app):
    await asyncio.sleep(15)
    while True:
        try:
            if STATE.get("auto_resume", True):
                down_providers = [
                    p for p, st in STATE["provider_status"].items() if not st["ok"]
                ]
                for p in down_providers:
                    if now_ts() >= STATE["provider_status"][p].get("next_probe", 0):
                        ok = await probe_provider(p)
                        if ok:
                            STATE["provider_status"][p]["ok"] = True
                            STATE["provider_status"][p]["error"] = ""
                            save_state()
                            await on_provider_recovered(p, app)
                        else:
                            STATE["provider_status"][p]["next_probe"] = now_ts() + PROBE_INTERVAL_SEC
                            save_state()
        except Exception as e:
            logger.error(f"probe loop error: {e}")
        await asyncio.sleep(60)


async def on_provider_recovered(provider: str, app):
    # إرجاع أي دور كان مستبدلاً من هذا المزود
    restored_roles = []
    for role, info in list(STATE["temp_substitutions"].items()):
        if info.get("from") == provider:
            STATE["roles"][role] = provider
            del STATE["temp_substitutions"][role]
            restored_roles.append(role)
    save_state()

    await notify_admin(
        app,
        f"✅ عاد {provider} للعمل!\n"
        + (f"تمت إعادة الأدوار: {', '.join(restored_roles)}\n" if restored_roles else "")
        + "⏳ جاري استئناف المهام الموقوفة وغير المراجعة تلقائياً...",
    )
    if STATE["auto_resume"]:
        await resume_interrupted_workload(app)


async def resume_interrupted_workload(app):
    if STATE["system_state"] == "resuming":
        return
    STATE["system_state"] = "resuming"
    save_state()
    try:
        # 1) مراجعة مهام العامل غير المراجعة إذا كان OpenRouter متاحاً
        if STATE["provider_status"]["openrouter"]["ok"] and STATE["unreviewed_tasks"]:
            await notify_admin(app, f"🔎 مراجعة {len(STATE['unreviewed_tasks'])} مهمة غير مراجعة...")
            remaining = []
            for item in list(STATE["unreviewed_tasks"]):
                task = item["task"]
                code_out = item.get("code")
                if not code_out:
                    remaining.append(item)
                    continue
                review_prompt = [
                    {
                        "role": "system",
                        "content": "أنت المشرف البرمجي. راجع الكود التالي واعتمده أو صححه. أعد الكود النهائي فقط.",
                    },
                    {
                        "role": "user",
                        "content": f"المهمة: {task.get('instruction')}\nالكود:\n{code_out}",
                    },
                ]
                try:
                    final_code = await call_role("supervisor", review_prompt, app)
                    final_code = clean_code_block(final_code)
                    if gh_ready():
                        await gh_put_file(
                            task.get("file", "output.txt"),
                            final_code,
                            f"Review approved task #{task.get('id')}: {task.get('instruction','')[:50]}",
                        )
                    await notify_admin(
                        app,
                        f"✅ تمت مراجعة المهمة #{task.get('id')} وحفظ `{task.get('file')}` في GitHub.",
                    )
                except Exception as e:
                    await notify_admin(app, f"⚠️ تعذرت المراجعة مجدداً: {e}")
                    remaining.append(item)
                    break
            STATE["unreviewed_tasks"] = remaining
            save_state()

        # 2) إكمال المهام الموقوفة من نفس الخطة
        if STATE["interrupted_workload"]:
            await notify_admin(app, f"▶️ استئناف {len(STATE['interrupted_workload'])} مهمة موقوفة...")
            work = list(STATE["interrupted_workload"])
            STATE["interrupted_workload"] = []
            save_state()
            for task in work:
                await execute_single_task(task, app)

        await save_checkpoint_to_github("Resume cycle finished")
        STATE["system_state"] = "idle"
        save_state()
        await notify_admin(app, "🏁 اكتمل الاستئناف وتوقف النظام بانتظار أوامرك.")
    except Exception as e:
        STATE["system_state"] = "paused_quota"
        save_state()
        await notify_admin(app, f"⚠️ توقف الاستئناف: {e}")


# ============================================================
# 8. تنفيذ المهام
# ============================================================
async def execute_single_task(task: dict, context_or_app):
    tid = task.get("id")
    ttype = task.get("type", "light")
    tfile = task.get("file", "output.txt")
    tinst = task.get("instruction", "")

    await notify_admin(context_or_app, f"⚙️ تنفيذ المهمة #{tid} ({ttype}) -> `{tfile}`")

    coder_role = "supervisor" if ttype == "complex" else "worker"
    coder_prompt = [
        {
            "role": "system",
            "content": "أنت مبرمج خبير. اكتب الكود المطلوب كاملاً وجاهزاً للحفظ دون شرح زائد، داخل code block.",
        },
        {"role": "user", "content": f"الملف: {tfile}\nالمطلوب: {tinst}"},
    ]

    try:
        code_out = await call_role(coder_role, coder_prompt, context_or_app)
        code_out = clean_code_block(code_out)
    except Exception as e:
        await notify_admin(context_or_app, f"❌ فشل {coder_role} في المهمة #{tid}: {e}")
        if coder_role == "worker":
            STATE["unreviewed_tasks"].append({"task": task, "code": None, "status": "failed_worker"})
        else:
            STATE["interrupted_workload"].append(task)
        save_state()
        return False

    if coder_role == "worker":
        review_prompt = [
            {
                "role": "system",
                "content": "أنت المشرف البرمجي. راجع الكود التالي واعتمده أو صححه. أعد الكود النهائي فقط.",
            },
            {"role": "user", "content": f"المهمة: {tinst}\nالكود:\n{code_out}"},
        ]
        try:
            final_code = await call_role("supervisor", review_prompt, context_or_app)
            final_code = clean_code_block(final_code)
        except Exception:
            STATE["unreviewed_tasks"].append({"task": task, "code": code_out, "status": "unreviewed"})
            save_state()
            await save_checkpoint_to_github(f"Unreviewed task #{tid} saved")
            return False
    else:
        final_code = code_out

    if gh_ready():
        try:
            await gh_put_file(tfile, final_code, f"Task #{tid}: {tinst[:60]}")
        except Exception as e:
            await notify_admin(context_or_app, f"⚠️ فشل الحفظ في GitHub: {e}\n\n{final_code[:800]}")
            return False

    await notify_admin(
        context_or_app,
        f"✅ أنجزت المهمة #{tid}\nالملف: `{tfile}`\nتم الحفظ في GitHub (فرع `{GITHUB_BRANCH}`).",
    )
    return True


# ============================================================
# 9. أوامر تيليجرام
# ============================================================
async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    STATE["admin_chat_id"] = update.effective_chat.id
    save_state()
    kb = InlineKeyboardMarkup([
        [InlineKeyboardButton("🔌 اختبار الاتصال", callback_data="test_all")],
        [InlineKeyboardButton("📊 حالة النظام", callback_data="status")],
        [InlineKeyboardButton("💾 حفظ فوري في GitHub", callback_data="checkpoint")],
    ])
    await update.message.reply_text(
        "🤖 بيئة عمل الوكلاء جاهزة\n"
        f"المدير: {STATE['roles']['manager']}\n"
        f"المشرف: {STATE['roles']['supervisor']}\n"
        f"المنفذ: {STATE['roles']['worker']}\n\n"
        "أرسل مهمتك نصاً أو صورة أو رابطاً أو ملفاً.",
        reply_markup=kb,
    )


async def cmd_test(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("⏳ جاري فحص الاتصال...")
    lines = ["🔍 نتائج الاختبار\n"]
    ok_gh, gh_info = await gh_check()
    lines.append(f"GitHub: {'✅' if ok_gh else '❌'} {gh_info}")
    for name, prov in PROVIDERS.items():
        if not prov.get("key"):
            lines.append(f"{name}: ⚠️ لا يوجد مفتاح")
            continue
        t0 = time.time()
        try:
            res = await call_provider_direct(name, [{"role": "user", "content": "قل OK"}], max_tokens=5)
            lines.append(f"{name}: ✅ ({time.time()-t0:.2f}s) {res[:30]}")
        except Exception as e:
            lines.append(f"{name}: ❌ {str(e)[:80]}")
    await update.message.reply_text("\n".join(lines))


async def cmd_status(update: Update, context: ContextTypes.DEFAULT_TYPE):
    lines = [
        "📊 حالة النظام\n",
        f"الحالة: {STATE['system_state']}",
        f"المدير: {STATE['roles']['manager']}",
        f"المشرف: {STATE['roles']['supervisor']}",
        f"المنفذ: {STATE['roles']['worker']}\n",
        f"غير مراجعة: {len(STATE['unreviewed_tasks'])}",
        f"موقوفة: {len(STATE['interrupted_workload'])}",
        f"الاستئناف التلقائي: {'مفعل' if STATE['auto_resume'] else 'موقوف'}\n",
    ]
    for p, st in STATE["provider_status"].items():
        if st["ok"]:
            lines.append(f"- {p}: ✅ يعمل")
        else:
            nxt = datetime.fromtimestamp(st.get("next_probe", 0), timezone.utc).strftime("%H:%M UTC")
            lines.append(f"- {p}: ❌ متوقف (فحص تالٍ ~{nxt})")
    if STATE["temp_substitutions"]:
        lines.append("\nاستبدالات مؤقتة:")
        for role, info in STATE["temp_substitutions"].items():
            lines.append(f"- {role}: {info['to']} بدلاً من {info['from']}")
    await update.message.reply_text("\n".join(lines))


async def cmd_replace(update: Update, context: ContextTypes.DEFAULT_TYPE):
    if len(context.args) < 3:
        await update.message.reply_text(
            "الاستخدام: /replace <role> <provider> <model>\n"
            "مثال: /replace supervisor openrouter qwen/qwen-2.5-coder-32b-instruct"
        )
        return
    role, provider, model = context.args[0], context.args[1], " ".join(context.args[2:])
    if role not in ORIGINAL_ROLES:
        await update.message.reply_text("الدور: manager / supervisor / worker")
        return
    if provider not in PROVIDERS:
        await update.message.reply_text("المزود: gemini / openrouter / groq")
        return
    STATE["roles"][role] = provider
    if provider == "openrouter":
        PROVIDERS["openrouter"]["models"] = [model]
    else:
        PROVIDERS[provider]["model"] = model
    STATE["provider_status"][provider]["ok"] = True
    STATE["temp_substitutions"].pop(role, None)
    save_state()
    await update.message.reply_text(f"✅ تم تعيين {role} -> {provider} ({model})")


async def cmd_autoresume(update: Update, context: ContextTypes.DEFAULT_TYPE):
    STATE["auto_resume"] = not STATE.get("auto_resume", True)
    save_state()
    await update.message.reply_text(
        f"الاستئناف التلقائي أصبح: {'مفعل' if STATE['auto_resume'] else 'موقوف'}"
    )


# ============================================================
# 10. معالجة الرسائل والمهام
# ============================================================
async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    STATE["admin_chat_id"] = update.effective_chat.id
    save_state()
    msg = update.message

    user_content = msg.text or msg.caption or ""

    # رابط
    if user_content.startswith("http"):
        await msg.reply_text("🌐 جاري قراءة الرابط...")
        page = await fetch_url_text(user_content)
        user_content = f"محتوى الرابط ({user_content}):\n{page}\n\nطلب المستخدم: {user_content}"

    # ملف
    if msg.document:
        f = await msg.document.get_file()
        raw = bytes(await f.download_as_bytearray())
        fname = msg.document.file_name or "file"
        if fname.lower().endswith((".txt", ".md", ".py", ".js", ".html", ".css", ".json", ".csv")):
            user_content += f"\n\nملف ({fname}):\n" + raw.decode("utf-8", errors="replace")[:15000]
        else:
            user_content += (
                f"\n\nملف مرفق ({fname}) ({len(raw)} بايت) Base64 مقتطع:\n"
                + base64.b64encode(raw).decode()[:15000]
            )

    # صورة
    image_b64 = None
    if msg.photo:
        f = await msg.photo[-1].get_file()
        raw = bytes(await f.download_as_bytearray())
        image_b64 = base64.b64encode(raw).decode()

    await msg.reply_chat_action("typing")
    await msg.reply_text("🧠 المدير يحلل المهمة ويضع الخطة...")

    try:
        state_md, _ = await gh_get_file(".ai/state.json")
    except Exception:
        state_md = None

    system_prompt = (
        "أنت المدير التقني (Manager) في بيئة وكلاء برمجية. "
        "حلل طلب المستخدم واقسمه إلى مهام صغيرة. "
        "لكل مهمة حدد النوع: 'light' (للمنفذ السريع) أو 'complex' (للمشرف البرمجي). "
        "أعد الناتج JSON فقط بهذا المخطط:\n"
        '{"summary":"...","tasks":[{"id":1,"type":"light|complex","file":"path","instruction":"..."}]}\n'
        f"حالة المشروع السابقة: {state_md or 'لا يوجد'}"
    )

    manager_messages = [{"role": "system", "content": system_prompt}]
    if image_b64:
        manager_messages.append({
            "role": "user",
            "content": [
                {"type": "text", "text": user_content or "حلل الصورة المرفقة واقترح خطة عمل."},
                {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_b64}"}},
            ],
        })
    else:
        manager_messages.append({"role": "user", "content": user_content})

    try:
        plan_text = await call_role("manager", manager_messages, context)
    except Exception as e:
        await msg.reply_text(f"❌ فشل المدير: {e}")
        return

    plan = extract_json(plan_text)
    if not plan or "tasks" not in plan:
        await msg.reply_text(f"⚠️ رد المدير ليس خطة JSON صالحة:\n{plan_text[:1000]}")
        return

    STATE["system_state"] = "running"
    save_state()
    tasks = plan.get("tasks", [])
    await msg.reply_text(f"📋 الخطة: {plan.get('summary','')}\nعدد المهام: {len(tasks)}")

    for idx, task in enumerate(tasks):
        if not STATE["provider_status"]["openrouter"]["ok"] and task.get("type") == "complex":
            STATE["interrupted_workload"].extend(tasks[idx:])
            save_state()
            await save_checkpoint_to_github("OpenRouter down during plan: remaining tasks saved")
            await msg.reply_text("⏸️ توقف OpenRouter، تم حفظ المهام المتبقية للاستئناف التلقائي.")
            return
        ok = await execute_single_task(task, context)
        if not ok and not STATE["provider_status"]["openrouter"]["ok"]:
            STATE["interrupted_workload"].extend(tasks[idx + 1:])
            save_state()
            await save_checkpoint_to_github("OpenRouter down: remaining tasks saved")
            await msg.reply_text("⏸️ توقف OpenRouter، تم حفظ المهام المتبقية.")
            return

    STATE["system_state"] = "idle"
    save_state()
    await save_checkpoint_to_github("Plan finished")
    await msg.reply_text("🏁 اكتملت الخطة وتوقف النظام بانتظار أوامرك.")


# ============================================================
# 11. الأزرار التفاعلية
# ============================================================
async def button_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    q = update.callback_query
    await q.answer()
    data = q.data

    if data == "test_all":
        await cmd_test(q.message, context)
    elif data == "status":
        await cmd_status(q.message, context)
    elif data == "checkpoint":
        await save_checkpoint_to_github("Manual checkpoint from button")
        await q.message.reply_text("💾 تم الحفظ في GitHub.")
    elif data == "sub:pause":
        await q.message.reply_text("⏸️ تم الإيقاف المؤقت حتى عودة المزود.")
    elif data.startswith("sub:"):
        parts = data.split(":")
        # sub:<role>:<down_provider>:<candidate>
        if len(parts) == 4:
            _, role, down_provider, cand = parts
            STATE["roles"][role] = cand
            STATE["temp_substitutions"][role] = {
                "from": down_provider,
                "to": cand,
                "since": now_ts(),
            }
            save_state()
            await q.message.reply_text(
                f"✅ تم تعيين {cand} بديلاً مؤقتاً لدور {role} (سيعمل بدورين)."
            )


# ============================================================
# 12. التشغيل
# ============================================================
async def post_init(app):
    await gh_ensure_branch()
    app.create_task(probe_and_resume_loop(app))


def main():
    load_state()
    if not TELEGRAM_TOKEN:
        raise SystemExit("❌ TELEGRAM_TOKEN غير موجود في Railway Variables")
    app = (
        ApplicationBuilder()
        .token(TELEGRAM_TOKEN)
        .post_init(post_init)
        .build()
    )
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("test", cmd_test))
    app.add_handler(CommandHandler("status", cmd_status))
    app.add_handler(CommandHandler("replace", cmd_replace))
    app.add_handler(CommandHandler("autoresume", cmd_autoresume))
    app.add_handler(CallbackQueryHandler(button_handler))
    app.add_handler(
        MessageHandler(
            (filters.TEXT | filters.PHOTO | filters.Document.ALL) & ~filters.COMMAND,
            handle_message,
        )
    )
    logger.info("✅ بيئة الوكلاء تعمل الآن...")
    app.run_polling()


if __name__ == "__main__":
    main()