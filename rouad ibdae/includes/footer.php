<?php
/**
 * Footer Template
 * Path: includes/footer.php
 *
 * Features:
 * - Copyright notice with dynamic year
 * - Quick links section
 * - Inclusion of common JS libraries (jQuery, Bootstrap, AOS)
 * - Initialization of AOS for page animations
 */
?>
<footer class="bg-dark text-light pt-4">
    <div class="container">
        <div class="row mb-3">
            <div class="col-12 col-md-4">
                <h5 class="text-uppercase">روابط سريعة</h5>
                <ul class="list-unstyled">
                    <li><a href="/index.php" class="text-light">الصفحة الرئيسية</a></li>
                    <li><a href="/about.php" class="text-light">من نحن</a></li>
                    <li><a href="/services.php" class="text-light">الخدمات</a></li>
                    <li><a href="/contact.php" class="text-light">اتصل بنا</a></li>
                    <li><a href="/privacy.php" class="text-light">سياسة الخصوصية</a></li>
                </ul>
            </div>

            <div class="col-12 col-md-4">
                <h5 class="text-uppercase">تابعنا</h5>
                <ul class="list-inline">
                    <li class="list-inline-item"><a href="#" class="text-light"><i class="fab fa-facebook-f"></i></a></li>
                    <li class="list-inline-item"><a href="#" class="text-light"><i class="fab fa-twitter"></i></a></li>
                    <li class="list-inline-item"><a href="#" class="text-light"><i class="fab fa-instagram"></i></a></li>
                    <li class="list-inline-item"><a href="#" class="text-light"><i class="fab fa-linkedin-in"></i></a></li>
                </ul>
            </div>

            <div class="col-12 col-md-4">
                <h5 class="text-uppercase">معلومات التواصل</h5>
                <p class="mb-0"><i class="fas fa-map-marker-alt me-2"></i>المدينة، الدولة</p>
                <p class="mb-0"><i class="fas fa-phone me-2"></i>+123 456 7890</p>
                <p class="mb-0"><i class="fas fa-envelope me-2"></i>info@example.com</p>
            </div>
        </div>

        <hr class="border-secondary">

        <div class="row">
            <div class="col-12 text-center">
                <p class="mb-0">&copy; <?php echo date('Y'); ?>\nجميع الحقوق محفوظة لـ <a href="/" class="text-light text-decoration-underline">رواد إبداع</a>.</p>
            </div>
        </div>
    </div>
</footer>

<!-- Scripts -->
<script src="https://code.jquery.com/jquery-3.6.0.min.js"
        integrity="sha384-KyZXEAg3QhqLMpG8r+Knujsl5/6U5dZ+7Yj6oU5T2dKzJQ2G8c+e3z8nR6E3d0T8"
        crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"
        integrity="sha384-kenU1KFdBIe4zVF0s0G1M5b4hcpxyD9F7jL+Y5G+U3q4U2R6Y0ZzK3Pjz8G2K9oZ"
        crossorigin="anonymous"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js"
        integrity="sha384-6A4K7gO8Fz5hH+K2Y7L6K9vQ3t0QfB4JbR9s9U5kZL9JzU+2Q3V+7V4wZ6M6R6J9"
        crossorigin="anonymous"></script>

<script>
    // Initialize AOS animations
    AOS.init({
        once: true,
        duration: 800,
        easing: 'ease-in-out',
    });
</script>

<!-- Optional: custom script file -->
<script src="/assets/js/main.js"></script>

<?php
// End of footer.php
?>