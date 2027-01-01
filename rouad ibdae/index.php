<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>رواد الإبداع | منصة التطوع والتنمية</title>
    
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&display=swap" rel="stylesheet">
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- GSAP & ScrollTrigger -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js"></script>

    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        arabic: ['Cairo', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#f0f9ff',
                            100: '#e0f2fe',
                            500: '#0ea5e9',
                            600: '#0284c7',
                            900: '#0c4a6e',
                        }
                    }
                }
            }
        }
    </script>

    <style>
        body {
            font-family: 'Cairo', sans-serif;
            direction: rtl;
        }
        .rtl-fix {
            direction: rtl;
            text-align: right;
        }
        .counter-value {
            font-variant-numeric: tabular-nums;
        }
        .reveal {
            opacity: 0;
        }
        /* Custom Scrollbar */
        ::-webkit-scrollbar {
            width: 8px;
        }
        ::-webkit-scrollbar-track {
            background: #f1f1f1;
        }
        ::-webkit-scrollbar-thumb {
            background: #0ea5e9;
            border-radius: 4px;
        }
    </style>
</head>
<body class="bg-gray-50 text-gray-900">

    <!-- Navbar -->
    <nav class="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-16 items-center">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                        <span class="text-white font-bold text-xs">ر</span>
                    </div>
                    <span class="font-bold text-xl text-brand-900">رواد الإبداع</span>
                </div>
                <div class="hidden md:block space-x-8">
                    <a href="#home" class="text-gray-600 hover:text-brand-600 transition">الرئيسية</a>
                    <a href="#departments" class="text-gray-600 hover:text-brand-600 transition">الأقسام</a>
                    <a href="#events" class="text-gray-600 hover:text-brand-600 transition">الفعاليات</a>
                    <a href="#join" class="text-gray-600 hover:text-brand-600 transition">انضم إلينا</a>
                </div>
                <a href="#join" class="bg-brand-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-brand-700 transition shadow-lg shadow-brand-500/30">
                    التسجيل الآن
                </a>
            </div>
        </div>
    </nav>

    <!-- Hero Section -->
    <section id="home" class="pt-32 pb-20 lg:pt-48 lg:pb-32 relative overflow-hidden">
        <div class="absolute top-0 right-0 w-96 h-96 bg-brand-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div class="absolute bottom-0 left-0 w-96 h-96 bg-brand-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div class="grid md:grid-cols-2 gap-12 items-center">
                <div class="space-y-6 reveal">
                    <h2 class="text-4xl md:text-6xl font-extrabold text-brand-900 leading-tight">
                        نصنع <span class="text-brand-600">الإيجابية</span> معاً
                    </h2>
                    <p class="text-lg text-gray-600 leading-relaxed">
                        منصة متكاملة لتنظيم الأعمال التطوعية والمبادرات المجتمعية في المجالات البيئية والعلمية والثقافية. انضم إلينا لتكون جزءًا من التغيير.
                    </p>
                    <div class="flex flex-col sm:flex-row gap-4">
                        <a href="#join" class="bg-brand-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-brand-700 transition shadow-xl transform hover:-translate-y-1">
                            انضم إلينا الآن
                        </a>
                        <a href="#events" class="bg-white text-brand-600 border border-brand-200 px-8 py-4 rounded-xl font-bold text-lg hover:bg-brand-50 transition">
                            الفعاليات القادمة
                        </a>
                    </div>
                </div>

                <div class="relative reveal">
                    <div class="absolute inset-0 bg-gradient-to-br from-brand-500 to-blue-700 rounded-2xl p-1">
                        <div class="bg-white rounded-xl p-8 md:p-12 relative z-10 shadow-2xl">
                            <div class="grid grid-cols-3 gap-6 mb-8 border-b border-gray-100 pb-8">
                                <div class="text-center">
                                    <div class="text-3xl font-black text-brand-600 counter-value" data-target="1250" data-suffix="ساعة">0</div>
                                    <div class="text-sm text-gray-500 mt-1">ساعة تطوع</div>
                                </div>
                                <div class="text-center">
                                    <div class="text-3xl font-black text-brand-600 counter-value" data-target="340">0</div>
                                    <div class="text-sm text-gray-500 mt-1">عضو نشط</div>
                                </div>
                                <div class="text-center">
                                    <div class="text-3xl font-black text-brand-600 counter-value" data-target="25">0</div>
                                    <div class="text-sm text-gray-500 mt-1">فعالية ناجحة</div>
                                </div>
                            </div>
                            
                            <div class="space-y-4">
                                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <span class="text-gray-600">معدل رضا المتطوعين</span>
                                    <div class="flex gap-1">
                                        <span class="text-yellow-400">★</span><span class="text-yellow-400">★</span><span class="text-yellow-400">★</span><span class="text-yellow-400">★</span><span class="text-yellow-400">★</span>
                                    </div>
                                </div>
                                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <span class="text-gray-600">مبادرات مجتمعية</span>
                                    <span class="font-bold text-brand-600">15 Initiative</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Departments Section -->
    <section id="departments" class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-brand-900 mb-4">أقسامنا المتخصصة</h2>
                <div class="w-20 h-1 bg-brand-600 mx-auto rounded-full"></div>
                <p class="text-gray-600 mt-4">نغطي مجالات متنوعة لخدمة المجتمع وتطوير القدرات</p>
            </div>

            <div class="grid md:grid-cols-3 gap-8">
                <!-- Environmental -->
                <div class="group reveal bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:border-brand-300 transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                    <div class="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-600 group-hover:text-white transition-colors">
                        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">القسم البيئي</h3>
                    <p class="text-gray-600 mb-6">مبادرات تشجير، تنظيف الشواطئ، والتوعية بحماية الموارد الطبيعية والاستدامة.</p>
                    <a href="#" class="text-brand-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition">تعرف أكثر →</a>
                </div>

                <!-- Scientific -->
                <div class="group reveal bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:border-brand-300 transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                    <div class="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">القسم العلمي</h3>
                    <p class="text-gray-600 mb-6">ورش عمل، مسابقات علمية، ودعم للبحث العلمي الموجه لخدمة القضايا المجتمعية.</p>
                    <a href="#" class="text-brand-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition">تعرف أكثر →</a>
                </div>

                <!-- Cultural -->
                <div class="group reveal bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:border-brand-300 transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                    <div class="w-16 h-16 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">القسم الثقافي</h3>
                    <p class="text-gray-600 mb-6">مبادرات قراءة، فعاليات فنية، وحملات تعزيز الهوية الثقافية والتراث الوطني.</p>
                    <a href="#" class="text-brand-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition">تعرف أكثر →</a>
                </div>
            </div>
        </div>
    </section>

    <!-- Events Section -->
    <section id="events" class="py-20 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-end mb-12 reveal">
                <div>
                    <h2 class="text-3xl md:text-4xl font-bold text-brand-900">الفعاليات القادمة</h2>
                    <p class="text-gray-600">لا تفوت فعالياتنا المميزة والتسجيل متاح الآن</p>
                </div>
                <a href="#" class="text-brand-600 font-bold hover:text-brand-700">عرض جميع الفعاليات →</a>
            </div>

            <div class="grid md:grid-cols-3 gap-8">
                <!-- Event 1 -->
                <div class="reveal bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all group">
                    <div class="h-48 bg-brand-100 relative">
                        <div class="absolute top-4 left-4 bg-white px-3 py-1 rounded-full text-brand-600 font-bold text-xs">قريباً</div>
                        <img src="https://images.unsplash.com/photo-1544717305-27826136e25e?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" alt="غرس أشجار" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    </div>
                    <div class="p-6">
                        <div class="flex justify-between items-start mb-2">
                            <span class="text-brand-600 font-bold text-sm">بيئي</span>
                            <span class="text-gray-400 text-xs">15 أكتوبر 2023</span>
                        </div>
                        <h3 class="text-xl font-bold text-gray-900 mb-3">حملة تشجير لشوارع المدينة</h3>
                        <p class="text-gray-600 text-sm mb-6 line-clamp-2">مشاركة في غرس 500 شجرة في limiting areas within the city to improve air quality.</p>
                        <button class="w-full bg-brand-600 text-white py-3 rounded-xl font-bold hover:bg-brand-700 transition">التسجيل</button>
                    </div>
                </div>

                <!-- Event 2 -->
                <div class="reveal bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all group" style="animation-delay: 0.2s">
                    <div class="h-48 bg-brand-100 relative">
                        <div class="absolute top-4 left-4 bg-white px-3 py-1 rounded-full text-brand-600 font-bold text-xs">قريباً</div>
                        <img src="https://images.unsplash.com/photo-1532012197267-da84d127e765?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" alt="ورشة علمية" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    </div>
                    <div class="p-6">
                        <div class="flex justify-between items-start mb-2">
                            <span class="text-purple-600 font-bold text-sm">علمي</span>
                            <span class="text-gray-400 text-xs">22 أكتوبر 2023</span>
                        </div>
                        <h3 class="text-xl font-bold text-gray-900 mb-3">ورشة في البرمجة للمبتدئين</h3>
                        <p class="text-gray-600 text-sm mb-6 line-clamp-2">تعلم أساسيات برمجة الويب باستخدام HTML و CSS وجافا سكريبت.</p>
                        <button class="w-full bg-brand-600 text-white py-3 rounded-xl font-bold hover:bg-brand-700 transition">التسجيل</button>
                    </div>
                </div>

                <!-- Event 3 -->
                <div class="reveal bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all group" style="animation-delay: 0.4s">
                    <div class="h-48 bg-brand-100 relative">
                        <div class="absolute top-4 left-4 bg-white px-3 py-1 rounded-full text-brand-600 font-bold text-xs">قريباً</div>
                        <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" alt="فعالية ثقافية" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    </div>
                    <div class="p-6">
                        <div class="flex justify-between items-start mb-2">
                            <span class="text-orange-600 font-bold text-sm">ثقافي</span>
                            <span class="text-gray-400 text-xs">30 أكتوبر 2023</span>
                        </div>
                        <h3 class="text-xl font-bold text-gray-900 mb-3">أمسية شعرية وطنية</h3>
                        <p class="text-gray-600 text-sm mb-6 line-clamp-2">احتفاء بالشعر العربي والفصحى بمشاركة عدد من الشعراء الموهوبين.</p>
                        <button class="w-full bg-brand-600 text-white py-3 rounded-xl font-bold hover:bg-brand-700 transition">التسجيل</button>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Join Us Section -->
    <section id="join" class="py-20 bg-brand-900 text-white relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div class="text-center mb-16 reveal">
                <h2 class="text-3xl md:text-5xl font-extrabold mb-6">انضم إلى عائلة رواد الإبداع</h2>
                <p class="text-brand-200 text-lg max-w-2xl mx-auto">سواء كنت ترغب في التطوع، أو اقتراح مبادرة، أو التعلم معنا، فإن بابنا مفتوح للجميع.</p>
            </div>

            <div class="grid md:grid-cols-2 gap-12 items-center reveal">
                <div class="space-y-6">
                    <div class="flex items-start gap-4">
                        <div class="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center shrink-0">
                            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                        </div>
                        <div>
                            <h4 class="font-bold text-lg">سهل وسريع</h4>
                            <p class="text-brand-300 text-sm">تسجيل يستغرق دقيقتين فقط عبر نموذج إلكتروني.</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center shrink-0">
                            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        </div>
                        <div>
                            <h4 class="font-bold text-lg">الشهادات المعتمدة</h4>
                            <p class="text-brand-300 text-sm">احصل على شهادات تقدير معتمدة بعد إتمام الساعات التطوعية.</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center shrink-0">
                            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                        <div>
                            <h4 class="font-bold text-lg">تأثير حقيقي</h4>
                            <p class="text-brand-300 text-sm">مساهمتك ستصل مباشرة إلى مستحقيها في المجتمع.</p>
                        </div>
                    </div>
                </div>

                <div class="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20 shadow-2xl">
                    <form action="#" method="POST" class="space-y-6">
                        <div class="grid md:grid-cols-2 gap-6">
                            <div>
                                <label class="block text-sm font-medium text-brand-300 mb-2">الاسم الكامل</label>
                                <input type="text" name="name" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition" placeholder="أحمد محمد">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-brand-300 mb-2">البريد الإلكتروني</label>
                                <input type="email" name="email" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition" placeholder="ahmed@example.com">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-brand-300 mb-2">رقم الجوال</label>
                            <input type="tel" name="phone" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition" placeholder="+966 50 123 4567">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-brand-300 mb-2">القسم المفضل</label>
                            <select name="department" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition">
                                <option>القسم البيئي</option>
                                <option>القسم العلمي</option>
                                <option>القسم الثقافي</option>
                                <option>جميع الأقسام</option>
                            </select>
                        </div>
                        <button type="submit" class="w-full bg-brand-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-brand-500 transition shadow-lg shadow-brand-600/30">
                            إرسال طلب الانضمام
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex flex-col md:flex-row justify-between items-center gap-6">
                <div class="flex items-center gap-2">
                    <div class="w-6 h-6 bg-brand-600 rounded flex items-center justify-center">
                        <span class="text-white font-bold text-[10px]">ر</span>
                    </div>
                    <span class="font-bold text-xl text-white">رواد الإبداع</span>
                </div>
                <p class="text-sm">جميع الحقوق محفوظة © 2023 platform.ibdae.com</p>
                <div class="flex gap-4">
                    <a href="#" class="hover:text-brand-400 transition">تويتر</a>
                    <a href="#" class="hover:text-brand-400 transition">إنستغرام</a>
                    <a href="#" class="hover:text-brand-400 transition">لينكد إن</a>
                </div>
            </div>
        </div>
    </footer>

    <!-- GSAP Animations Script -->
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            gsap.registerPlugin(ScrollTrigger);

            // 1. Hero Reveal Animation
            gsap.from(".reveal", {
                scrollTrigger: {
                    trigger: ".reveal",
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                },
                y: 50,
                opacity: 0,
                duration: 0.8,
                stagger: 0.2,
                ease: "power3.out"
            });

            // 2. Animated Counters
            const counters = document.querySelectorAll('.counter-value');
            const speed = 200; 

            const animateCounters = () => {
                counters.forEach(counter => {
                    const target = +counter.getAttribute('data-target');
                    const suffix = counter.getAttribute('data-suffix') || '';
                    const start = 0;
                    const increment = target / speed;

                    const updateCounter = () => {
                        const current = +counter.innerText;
                        if (current < target) {
                            counter.innerText = Math.ceil(current + increment) + suffix;
                            setTimeout(updateCounter, 1);
                        } else {
                            counter.innerText = target + suffix;
                        }
                    };
                    updateCounter();
                });
            };

            // Trigger counters when hero section is visible
            ScrollTrigger.create({
                trigger: "#home",
                start: "top 60%",
                once: true,
                onEnter: animateCounters
            });

            // 3. Navbar Blur on Scroll
            window.addEventListener('scroll', () => {
                const nav = document.querySelector('nav');
                if (window.scrollY > 50) {
                    nav.classList.add('shadow-md');
                } else {
                    nav.classList.remove('shadow-md');
                }
            });
        });
    </script>
</body>
</html>