<?php
// includes/header.php
// قالب الهيدر الشامل: يفتح المستند فقط — وسوما body/html تُغلق في includes/footer.php
// ✅ أُزيلت </body></html> من نهاية الملف (قالب مضمّن لا يجوز أن يغلق المستند)
?>
<!DOCTYPE html>
<html lang="ar" dir="rtl"> <!-- ✅ إضافة dir="rtl" (ضروري للغة العربية) -->
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="الموقع الرسمي لنادي الرواد للإبداع — أنشطة النادي وخدماته وفعالياته.">
    <title><?php echo isset($pageTitle) ? htmlspecialchars($pageTitle, ENT_QUOTES, 'UTF-8') . ' | نادي الرواد للإبداع' : 'نادي الرواد للإبداع'; ?></title> <!-- ✅ عنوان ديناميكي لكل صفحة -->
    <link rel="icon" type="image/png" href="/assets/images/logo.png">

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Amiri&family=Cairo:wght@400;600&display=swap" rel="stylesheet">

    <!-- Main stylesheet -->
    <link rel="stylesheet" href="/assets/css/style.css">

    <!-- ✅ تطبيق الوضع الليلي فوراً قبل الرسم لتفادي وميض الصفحة (FOUC) + دعم تفضيل النظام -->
    <script>
        (function () {
            var saved = null;
            try { saved = localStorage.getItem('theme'); } catch (e) { /* قد يُمنع في وضع التصفح الخاص */ }
            var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (saved === 'dark' || (saved === null && prefersDark)) {
                document.documentElement.classList.add('dark-mode');
            }
        })();
    </script>

    <!-- GSAP (✅ defer + أُزيل integrity الوهمي لأنه كان سيمنع تحميل المكتبة بالكامل) -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js" defer></script>

    <!-- ✅ Lenis: استُبدل رابط الحزمة القديمة (@studio-freight/lenis@1.0.0) بالحزمة الرسمية الحالية -->
    <script src="https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js" defer></script>
</head>
<body>
<!-- ✅ مزامنة الوضع الليلي على body قبل رسم الهيدر (توافق مع CSS يستهدف body) -->
<script>if (document.documentElement.classList.contains('dark-mode')) document.body.classList.add('dark-mode');</script>

<header class="site-header">
    <!-- الشعار واسم النادي -->
    <div class="logo-container">
        <img src="/assets/images/logo.png" alt="شعار النادي" class="logo">
        <!-- ✅ span بدل h1: القالب مشترك بين كل الصفحات فلا يصح تكرار H1 في كل صفحة (SEO) -->
        <span class="club-name">نادي الرواد للإبداع</span>
    </div>

    <!-- زر القائمة المتنقلة (✅ خصائص ARIA للوصولية) -->
    <button class="nav-toggle" aria-label="قائمة الهاتف" aria-expanded="false" aria-controls="main-nav">
        <span></span><span></span><span></span>
    </button>

    <!-- القائمة الرئيسية -->
    <nav class="main-nav" id="main-nav">
        <ul>
            <li><a href="/">الرئيسية</a></li>
            <li><a href="/about.php">من نحن</a></li>
            <li><a href="/services.php">الخدمات</a></li>
            <li><a href="/gallery.php">معرض الصور</a></li>
            <li><a href="/contact.php">اتصل بنا</a></li>
        </ul>
    </nav>

    <!-- زر تبديل الوضع الليلي -->
    <button class="theme-toggle" aria-label="تبديل الوضع الليلي" aria-pressed="false">🌙</button>
</header>

<script>
    document.addEventListener('DOMContentLoaded', function () {
        var root = document.documentElement;
        var body = document.body;
        var themeBtn = document.querySelector('.theme-toggle');
        var navToggle = document.querySelector('.nav-toggle');
        var nav = document.querySelector('.main-nav');

        /* ---------- الوضع الليلي ---------- */
        function applyTheme(dark, save) {
            root.classList.toggle('dark-mode', dark);
            body.classList.toggle('dark-mode', dark); // يعمل مع CSS يستهدف html أو body
            root.style.colorScheme = dark ? 'dark' : 'light'; // تكييف عناصر المتصفح الأصلية
            if (themeBtn) {
                themeBtn.textContent = dark ? '☀️' : '🌙'; // ✅ تحديث الأيقونة حسب الحالة
                themeBtn.setAttribute('aria-pressed', String(dark));
                themeBtn.setAttribute('aria-label', dark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي');
            }
            if (save) {
                try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
            }
        }

        // مزامنة الواجهة مع الحالة المطبقة مسبقاً في <head> (بدون كتابة التخزين)
        applyTheme(root.classList.contains('dark-mode'), false);

        if (themeBtn) {
            themeBtn.addEventListener('click', function () {
                applyTheme(!root.classList.contains('dark-mode'), true);
            });
        }

        /* ---------- قائمة الهاتف ---------- */
        function closeNav() {
            if (!nav || !navToggle) return;
            nav.classList.remove('open');
            navToggle.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
        }

        if (navToggle && nav) {
            navToggle.addEventListener('click', function () {
                var open = nav.classList.toggle('open');
                navToggle.classList.toggle('active', open);
                navToggle.setAttribute('aria-expanded', String(open)); // ✅ تحديث aria-expanded
            });

            // ✅ إغلاق القائمة عند اختيار أحد الروابط
            nav.addEventListener('click', function (e) {
                if (e.target.closest('a')) closeNav();
            });

            // ✅ إغلاق القائمة بمفتاح Escape
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') closeNav();
            });
        }

        /* ---------- Lenis: تمرير سلس (✅ حماية من غياب المكتبة) ---------- */
        if (typeof Lenis !== 'undefined') {
            var lenis = new Lenis();
            var raf = function (time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            };
            requestAnimationFrame(raf);
        } else {
            console.warn('Lenis: تعذّر تحميل المكتبة — سيُستخدم التمرير الافتراضي للمتصفح.');
        }
    });
</script>

<!-- يُضمَّن بعده محتوى الصفحة، ثم يتولى includes/footer.php إغلاق </body> و </html> -->