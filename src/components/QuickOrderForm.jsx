// src/components/QuickOrderForm.jsx
import React, { useState, useRef, useId } from "react";

/**
 * استمارة الطلب السريع — الدفع عند الاستلام (COD)
 *
 * @param {Array<{id: string|number, name: string, price?: number}>} products  قائمة المنتجات
 * @param {number} deliveryFee سعر التوصيل (دج)
 * @param {(order: object) => void|Promise} onSubmit دالة الإرسال (ترمي استثناء عند الفشل)
 */

/* ══════════════ الولايات الجزائرية (58 ولاية) ══════════════ */
const WILAYAS = [
  { code: "01", name: "أدرار" },
  { code: "02", name: "الشلف" },
  { code: "03", name: "الأغواط" },
  { code: "04", name: "أم البواقي" },
  { code: "05", name: "باتنة" },
  { code: "06", name: "بجاية" },
  { code: "07", name: "بسكرة" },
  { code: "08", name: "بشار" },
  { code: "09", name: "البليدة" },
  { code: "10", name: "البويرة" },
  { code: "11", name: "تمنراست" },
  { code: "12", name: "تبسة" },
  { code: "13", name: "تلمسان" },
  { code: "14", name: "تيارت" },
  { code: "15", name: "تيزي وزو" },
  { code: "16", name: "الجزائر" },
  { code: "17", name: "الجلفة" },
  { code: "18", name: "جيجل" },
  { code: "19", name: "سطيف" },
  { code: "20", name: "سعيدة" },
  { code: "21", name: "سكيكدة" },
  { code: "22", name: "سيدي بلعباس" },
  { code: "23", name: "عنابة" },
  { code: "24", name: "قالمة" },
  { code: "25", name: "قسنطينة" },
  { code: "26", name: "المدية" },
  { code: "27", name: "مستغانم" },
  { code: "28", name: "المسيلة" },
  { code: "29", name: "معسكر" },
  { code: "30", name: "ورقلة" },
  { code: "31", name: "وهران" },
  { code: "32", name: "البيض" },
  { code: "33", name: "إليزي" },
  { code: "34", name: "برج بوعريريج" },
  { code: "35", name: "بومرداس" },
  { code: "36", name: "الطارف" },
  { code: "37", name: "تندوف" },
  { code: "38", name: "تيسمسيلت" },
  { code: "39", name: "الوادي" },
  { code: "40", name: "خنشلة" },
  { code: "41", name: "سوق أهراس" },
  { code: "42", name: "تيبازة" },
  { code: "43", name: "ميلة" },
  { code: "44", name: "عين الدفلى" },
  { code: "45", name: "النعامة" },
  { code: "46", name: "عين تموشنت" },
  { code: "47", name: "غرداية" },
  { code: "48", name: "غليزان" },
  { code: "49", name: "تيميمون" },
  { code: "50", name: "برج باجي مختار" },
  { code: "51", name: "أولاد جلال" },
  { code: "52", name: "بني عباس" },
  { code: "53", name: "عين صالح" },
  { code: "54", name: "عين قزام" },
  { code: "55", name: "تقرت" },
  { code: "56", name: "جانت" },
  { code: "57", name: "المغير" },
  { code: "58", name: "المنيعة" },
];

/* ══════════════ منتجات افتراضية (تُمرَّر عبر خاصية products) ══════════════ */
const DEFAULT_PRODUCTS = [
  { id: "p1", name: "قطعة واحدة", price: 3500 },
  { id: "p2", name: "قطعتان — العرض الخاص", price: 6000 },
  { id: "p3", name: "ثلاث قطع — العرض الاقتصادي", price: 8000 },
];

/* ══════════════ ثوابت وأدوات مساعدة ══════════════ */
const PHONE_REGEX = /^0[567]\d{8}$/; // 10 أرقام تبدأ بـ 05 / 06 / 07
const NAME_REGEX = /^[\u0600-\u06FF\u0750-\u077Fa-zA-Z\s'’\-]+$/;
const FIELDS = ["fullName", "phone", "wilaya", "productId"];

const formatPrice = (n) => `${Number(n || 0).toLocaleString("fr-FR")} دج`;

// تحويل الأرقام العربية-الهندية إلى أرقام لاتينية قبل التنقية
const AR_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const toLatinDigits = (s) =>
  s.replace(AR_DIGITS, (d) => {
    const code = d.charCodeAt(0);
    return String(code - (code >= 0x06f0 ? 0x06f0 : 0x0660));
  });

// تنظيف وتهيئة رقم الهاتف (يقبل +213 / 213 / 05xxxx…)
const normalizePhone = (raw) => {
  let d = toLatinDigits(String(raw)).replace(/\D/g, "");
  if (d.startsWith("213")) d = "0" + d.slice(3);
  if (/^[567]/.test(d)) d = "0" + d;
  return d.slice(0, 10);
};

/* ══════════════ قواعد التحقق من صحة المدخلات ══════════════ */
const validators = {
  fullName: (v) => {
    const name = String(v || "").trim();
    if (!name) return "يرجى إدخال الاسم الكامل";
    if (!NAME_REGEX.test(name)) return "الاسم يجب أن يحتوي على أحرف فقط";
    if (name.length < 3) return "الاسم قصير جداً";
    if (name.split(/\s+/).length < 2) return "يرجى إدخال الاسم واللقب (كلمتان على الأقل)";
    return "";
  },
  phone: (v) => {
    const p = String(v || "");
    if (!p) return "يرجى إدخال رقم الهاتف";
    if (!/^\d+$/.test(p)) return "رقم الهاتف يجب أن يحتوي على أرقام فقط";
    if (p.length !== 10) return `رقم الهاتف يجب أن يتكون من 10 أرقام (أدخلت ${p.length})`;
    if (!PHONE_REGEX.test(p)) return "رقم الهاتف يجب أن يبدأ بـ 05 أو 06 أو 07";
    return "";
  },
  wilaya: (v) => (v ? "" : "يرجى اختيار الولاية"),
  productId: (v) => (v ? "" : "يرجى اختيار المنتج المطلوب"),
};

/* ══════════════ أنماط CSS (للتركيز والحركات) ══════════════ */
const GLOBAL_CSS = `
.qof-input { transition: border-color .15s ease, box-shadow .15s ease, background-color .15s ease; }
.qof-input:focus { border-color: #f97316 !important; box-shadow: 0 0 0 3px rgba(249,115,22,.16); }
.qof-input.qof-invalid:focus { border-color: #ef4444 !important; box-shadow: 0 0 0 3px rgba(239,68,68,.16); }
.qof-btn { transition: transform .12s ease, box-shadow .2s ease, filter .2s ease; }
.qof-btn:hover:not(:disabled) { filter: brightness(1.04); box-shadow: 0 8px 22px rgba(234,88,12,.35); }
.qof-btn:active:not(:disabled) { transform: translateY(1px); }
.qof-btn:focus-visible { outline: 3px solid rgba(249,115,22,.35); outline-offset: 2px; }
@keyframes qofSpin { to { transform: rotate(360deg); } }
.qof-spinner { width: 16px; height: 16px; border: 2.5px solid rgba(255,255,255,.45); border-top-color: #fff; border-radius: 50%; animation: qofSpin .7s linear infinite; }
@keyframes qofShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }
.qof-shake { animation: qofShake .35s ease; }
`;

/* ══════════════ أنماط inline ══════════════ */
const S = {
  wrapper: {
    direction: "rtl",
    fontFamily: '"Segoe UI", "Noto Kufi Arabic", Tahoma, Arial, sans-serif',
    display: "flex",
    justifyContent: "center",
    padding: "16px",
  },
  card: {
    width: "100%",
    maxWidth: "480px",
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    overflow: "hidden",
    border: "1px solid #e5e7eb",
    boxShadow: "0 12px 40px rgba(0,0,0,0.10)",
  },
  header: {
    background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    color: "#ffffff",
    padding: "24px 22px 20px",
    textAlign: "center",
  },
  headerBadge: {
    display: "inline-block",
    backgroundColor: "rgba(255,255,255,0.18)",
    border: "1px solid rgba(255,255,255,0.35)",
    borderRadius: "999px",
    padding: "4px 14px",
    fontSize: "12.5px",
    fontWeight: 700,
    marginBottom: "10px",
  },
  headerTitle: { margin: 0, fontSize: "21px", fontWeight: 800 },
  headerSubtitle: { margin: "6px 0 0", fontSize: "13px", opacity: 0.92 },
  body: { padding: "22px" },
  field: { marginBottom: "15px" },
  label: { display: "block", fontSize: "13.5px", fontWeight: 700, color: "#374151", marginBottom: "6px" },
  required: { color: "#ef4444", marginInlineStart: "2px" },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    fontSize: "15px",
    fontFamily: "inherit",
    color: "#111827",
    backgroundColor: "#ffffff",
    border: "1.5px solid #d1d5db",
    borderRadius: "10px",
  },
  inputInvalid: { borderColor: "#ef4444", backgroundColor: "#fef2f2" },
  inputValid: { borderColor: "#22c55e" },
  errorText: { color: "#dc2626", fontSize: "12.5px", marginTop: "5px", fontWeight: 600 },
  hintText: { color: "#9ca3af", fontSize: "12px", marginTop: "5px" },
  summary: {
    backgroundColor: "#f9fafb",
    border: "1px dashed #d1d5db",
    borderRadius: "12px",
    padding: "14px 16px",
    fontSize: "14px",
    color: "#374151",
    marginTop: "4px",
  },
  summaryRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "4px 0" },
  summaryTitle: { fontWeight: 800, fontSize: "13.5px", color: "#111827", marginBottom: "6px" },
  totalRow: {
    borderTop: "1px solid #e5e7eb",
    marginTop: "8px",
    paddingTop: "10px",
    fontWeight: 800,
    fontSize: "16px",
    color: "#ea580c",
  },
  button: {
    width: "100%",
    border: "none",
    padding: "15px",
    fontSize: "16.5px",
    fontWeight: 800,
    color: "#ffffff",
    background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    borderRadius: "12px",
    cursor: "pointer",
    marginTop: "16px",
    fontFamily: "inherit",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  buttonDisabled: { opacity: 0.65, cursor: "not-allowed" },
  trustNote: { textAlign: "center", fontSize: "12.5px", color: "#6b7280", marginTop: "12px" },
  submitErrorBox: {
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    borderRadius: "10px",
    padding: "10px 12px",
    fontSize: "13px",
    marginTop: "12px",
    textAlign: "center",
  },
  successWrap: { padding: "40px 26px", textAlign: "center" },
  successIcon: {
    width: "72px",
    height: "72px",
    lineHeight: "72px",
    margin: "0 auto 16px",
    fontSize: "34px",
    fontWeight: 800,
    color: "#16a34a",
    backgroundColor: "#dcfce7",
    borderRadius: "50%",
  },
  successTitle: { margin: "0 0 8px", fontSize: "21px", fontWeight: 800, color: "#166534" },
  successText: { margin: "0 0 20px", fontSize: "14.5px", color: "#4b5563", lineHeight: 1.8 },
  resetButton: {
    border: "1.5px solid #f97316",
    background: "#ffffff",
    color: "#ea580c",
    padding: "12px 30px",
    fontSize: "15px",
    fontWeight: 800,
    borderRadius: "12px",
    cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "none",
  },
};

const EXTRA_INPUT_STYLES = {
  phone: { direction: "ltr", textAlign: "right" },
  wilaya: { cursor: "pointer" },
  productId: { cursor: "pointer" },
};

/* ════════════════════════════════════════════════════════════
   المكوّن: QuickOrderForm
════════════════════════════════════════════════════════════ */
const QuickOrderForm = ({
  products = DEFAULT_PRODUCTS,
  deliveryFee = 600,
  onSubmit,
  title = "اطلب الآن — الدفع عند الاستلام",
  subtitle = "املأ الاستمارة وسنتصل بك لتأكيد الطلب",
  submitLabel = "تأكيد الطلب",
}) => {
  const [values, setValues] = useState({ fullName: "", phone: "", wilaya: "", productId: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | submitting | success
  const [submitError, setSubmitError] = useState("");
  const [lastOrder, setLastOrder] = useState(null);

  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const wilayaRef = useRef(null);
  const productRef = useRef(null);
  const refs = { fullName: nameRef, phone: phoneRef, wilaya: wilayaRef, productId: productRef };

  const uid = useId();
  const ids = {
    fullName: `${uid}-fullName`,
    phone: `${uid}-phone`,
    wilaya: `${uid}-wilaya`,
    productId: `${uid}-productId`,
  };

  const selectedProduct = products.find((p) => String(p.id) === String(values.productId)) || null;
  const total = selectedProduct ? Number(selectedProduct.price || 0) + Number(deliveryFee || 0) : 0;

  const showError = (f) => (touched[f] || attempted) && !!errors[f];

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: validators[field](value) }));
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validators[field](values[field]) }));
  };

  const inputStyle = (f) => {
    const base = { ...S.input, ...(EXTRA_INPUT_STYLES[f] || {}) };
    if (showError(f)) return { ...base, ...S.inputInvalid };
    if ((touched[f] || attempted) && values[f]) return { ...base, ...S.inputValid };
    return base;
  };
  const inputClass = (f) => `qof-input${showError(f) ? " qof-invalid" : ""}`;
  const errorBox = (f) =>
    showError(f) ? (
      <div id={`${ids[f]}-err`} style={S.errorText} role="alert">
        {errors[f]}
      </div>
    ) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "submitting") return;

    setAttempted(true);
    setSubmitError("");

    const newErrors = {};
    FIELDS.forEach((f) => { newErrors[f] = validators[f](values[f]); });
    setErrors(newErrors);
    setTouched({ fullName: true, phone: true, wilaya: true, productId: true });

    // التركيز على أول حقل غير صالح مع تأثير الاهتزاز
    const firstInvalid = FIELDS.find((f) => newErrors[f]);
    if (firstInvalid) {
      const el = refs[firstInvalid]?.current;
      if (el) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.remove("qof-shake");
        void el.offsetWidth; // إعادة تشغيل الأنيميشن
        el.classList.add("qof-shake");
      }
      return;
    }

    const wilaya = WILAYAS.find((w) => w.code === values.wilaya);
    const order = {
      fullName: values.fullName.trim().replace(/\s+/g, " "),
      phone: values.phone,
      wilayaCode: wilaya.code,
      wilayaName: wilaya.name,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      unitPrice: Number(selectedProduct.price || 0),
      deliveryFee: Number(deliveryFee || 0),
      totalPrice: Number(selectedProduct.price || 0) + Number(deliveryFee || 0),
      paymentMethod: "COD",
      createdAt: new Date().toISOString(),
    };

    if (typeof onSubmit !== "function") {
      setLastOrder(order);
      setStatus("success");
      return;
    }

    setStatus("submitting");
    try {
      await onSubmit(order);
      setLastOrder(order);
      setStatus("success");
    } catch (err) {
      setStatus("idle");
      setSubmitError(
        (err && err.message) || "حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مرة أخرى."
      );
    }
  };

  const resetForm = () => {
    setValues({ fullName: "", phone: "", wilaya: "", productId: "" });
    setErrors({});
    setTouched({});
    setAttempted(false);
    setStatus("idle");
    setSubmitError("");
    setLastOrder(null);
  };

  /* ─── شاشة النجاح بعد إرسال الطلب ─── */
  if (status === "success" && lastOrder) {
    return (
      <div style={S.wrapper}>
        <style>{GLOBAL_CSS}</style>
        <div style={S.card}>
          <div style={S.successWrap}>
            <div style={S.successIcon}>✓</div>
            <h3 style={S.successTitle}>تم استلام طلبك بنجاح!</h3>
            <p style={S.successText}>
              شكراً <b>{lastOrder.fullName}</b>، سنتصل بك قريباً على الرقم{" "}
              <b dir="ltr">{lastOrder.phone}</b> لتأكيد الطلب.
            </p>
            <div style={{ ...S.summary, marginBottom: "22px" }}>
              <div style={S.summaryTitle}>🧾 تفاصيل الطلب</div>
              <div style={S.summaryRow}>
                <span>المنتج</span>
                <b>{lastOrder.productName}</b>
              </div>
              <div style={S.summaryRow}>
                <span>الولاية</span>
                <b>{lastOrder.wilayaCode} - {lastOrder.wilayaName}</b>
              </div>
              <div style={S.summaryRow}>
                <span>طريقة الدفع</span>
                <b>الدفع عند الاستلام</b>
              </div>
              <div style={{ ...S.summaryRow, ...S.totalRow }}>
                <span>المبلغ الإجمالي</span>
                <span>{formatPrice(lastOrder.totalPrice)}</span>
              </div>
            </div>
            <button type="button" className="qof-btn" style={S.resetButton} onClick={resetForm}>
              إرسال طلب آخر
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ─── الاستمارة ─── */
  return (
    <div style={S.wrapper}>
      <style>{GLOBAL_CSS}</style>
      <div style={S.card}>
        <div style={S.header}>
          <div style={S.headerBadge}>🚚 توصيل لجميع ولايات الوطن (58 ولاية)</div>
          <h2 style={S.headerTitle}>{title}</h2>
          <p style={S.headerSubtitle}>{subtitle}</p>
        </div>

        <form style={S.body} onSubmit={handleSubmit} noValidate>
          {/* ─── الاسم الكامل ─── */}
          <div style={S.field}>
            <label style={S.label} htmlFor={ids.fullName}>
              الاسم الكامل <span style={S.required}>*</span>
            </label>
            <input
              ref={nameRef}
              id={ids.fullName}
              type="text"
              className={inputClass("fullName")}
              style={inputStyle("fullName")}
              placeholder="مثال: محمد أمين بن عيسى"
              value={values.fullName}
              onChange={(e) => setField("fullName", e.target.value)}
              onBlur={handleBlur("fullName")}
              autoComplete="name"
              maxLength={60}
              aria-invalid={showError("fullName") || undefined}
              aria-describedby={showError("fullName") ? `${ids.fullName}-err` : undefined}
            />
            {errorBox("fullName")}
          </div>

          {/* ─── رقم الهاتف ─── */}
          <div style={S.field}>
            <label style={S.label} htmlFor={ids.phone}>
              رقم الهاتف <span style={S.required}>*</span>
            </label>
            <input
              ref={phoneRef}
              id={ids.phone}
              type="tel"
              inputMode="numeric"
              dir="ltr"
              className={inputClass("phone")}
              style={inputStyle("phone")}
              placeholder="0551234567"
              value={values.phone}
              onChange={(e) => setField("phone", normalizePhone(e.target.value))}
              onBlur={handleBlur("phone")}
              autoComplete="tel-national"
              maxLength={10}
              aria-invalid={showError("phone") || undefined}
              aria-describedby={showError("phone") ? `${ids.phone}-err` : `${ids.phone}-hint`}
            />
            {errorBox("phone")}
            {!showError("phone") && (
              <div id={`${ids.phone}-hint`} style={S.hintText}>
                رقم موبايل جزائري — يبدأ بـ 05 أو 06 أو 07 (10 أرقام)
              </div>
            )}
          </div>

          {/* ─── الولاية (58 ولاية) ─── */}
          <div style={S.field}>
            <label style={S.label} htmlFor={ids.wilaya}>
              الولاية <span style={S.required}>*</span>
            </label>
            <select
              ref={wilayaRef}
              id={ids.wilaya}
              className={inputClass("wilaya")}
              style={inputStyle("wilaya")}
              value={values.wilaya}
              onChange={(e) => setField("wilaya", e.target.value)}
              onBlur={handleBlur("wilaya")}
              aria-invalid={showError("wilaya") || undefined}
            >
              <option value="">— اختر الولاية —</option>
              {WILAYAS.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.code} - {w.name}
                </option>
              ))}
            </select>
            {errorBox("wilaya")}
          </div>

          {/* ─── اختيار المنتج ─── */}
          <div style={S.field}>
            <label style={S.label} htmlFor={ids.productId}>
              اختر المنتج <span style={S.required}>*</span>
            </label>
            <select
              ref={productRef}
              id={ids.productId}
              className={inputClass("productId")}
              style={inputStyle("productId")}
              value={values.productId}
              onChange={(e) => setField("productId", e.target.value)}
              onBlur={handleBlur("productId")}
              aria-invalid={showError("productId") || undefined}
            >
              <option value="">— اختر المنتج —</option>
              {products.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name}
                  {p.price != null ? ` — ${formatPrice(p.price)}` : ""}
                </option>
              ))}
            </select>
            {errorBox("productId")}
          </div>

          {/* ─── ملخص الطلب ─── */}
          {selectedProduct && (
            <div style={S.summary}>
              <div style={S.summaryTitle}>🧾 ملخص الطلب</div>
              <div style={S.summaryRow}>
                <span>{selectedProduct.name}</span>
                <b>{formatPrice(selectedProduct.price)}</b>
              </div>
              <div style={S.summaryRow}>
                <span>سعر التوصيل</span>
                <b>{formatPrice(deliveryFee)}</b>
              </div>
              <div style={{ ...S.summaryRow, ...S.totalRow }}>
                <span>الإجمالي (يُدفع عند الاستلام)</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          )}

          {/* ─── زر التأكيد الرئيسي ─── */}
          <button
            type="submit"
            className="qof-btn"
            style={{ ...S.button, ...(status === "submitting" ? S.buttonDisabled : {}) }}
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "جاري إرسال الطلب…" : `🛒 ${submitLabel}`}
            {status === "submitting" && <span className="qof-spinner" />}
          </button>

          {submitError && (
            <div style={S.submitErrorBox} role="alert">
              {submitError}
            </div>
          )}

          <div style={S.trustNote}>
            🔒 لا تدفع أي شيء الآن — الدفع نقداً عند استلام الطلب
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuickOrderForm;