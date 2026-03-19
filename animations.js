/* ============================================
   KEYVAULT — Animation System
   Scroll-triggered animations, smooth scroll,
   and intersection observer setup
   ============================================ */

class AnimationSystem {
    constructor() {
        this.sections = [];
        this.scrollY = 0;
        this.targetScrollY = 0;
        this.currentScrollY = 0;
        this.scrollSpeed = 0.08; // Inertia factor
        this.navLinks = document.querySelectorAll('.nav-link');
        this.nav = document.getElementById('mainNav');

        this.init();
    }

    init() {
        this.setupScrollAnimations();
        this.setupIntersectionObserver();
        this.setupSmoothScroll();
        this.setupNavigation();
        this.triggerHeroAnimations();
    }

    // ========== Hero Animations ==========
    triggerHeroAnimations() {
        // Trigger after preloader hides
        setTimeout(() => {
            const heroElements = document.querySelectorAll('.hero-content .animate-in, .hero-3d-hint.animate-in, .hero-stats-bar.animate-in, .scroll-indicator.animate-in');
            heroElements.forEach((el, index) => {
                setTimeout(() => {
                    el.classList.add('visible');
                }, index * 100); // Staggered entrance
            });
        }, 800);
    }

    // ========== Intersection Observer ==========
    setupIntersectionObserver() {
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -80px 0px',
            threshold: 0.1,
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    // Don't unobserve to allow re-animation if needed
                }
            });
        }, observerOptions);

        document.querySelectorAll('.animate-on-scroll').forEach(el => {
            observer.observe(el);
        });
    }

    // ========== Smooth Scroll with Inertia ==========
    setupSmoothScroll() {
        // Use native scroll but add smooth anchor navigation
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = anchor.getAttribute('href');
                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    const offset = targetEl.offsetTop - 80;
                    window.scrollTo({
                        top: offset,
                        behavior: 'smooth'
                    });

                    // Close mobile menu if open
                    const mobileMenu = document.getElementById('mobileMenu');
                    const hamburger = document.getElementById('hamburger');
                    if (mobileMenu && mobileMenu.classList.contains('open')) {
                        mobileMenu.classList.remove('open');
                        hamburger.classList.remove('active');
                    }
                }
            });
        });
    }

    // ========== Scroll Animations ==========
    setupScrollAnimations() {
        let lastScroll = 0;

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;

            // Nav scroll state
            if (scrollY > 50) {
                this.nav.classList.add('scrolled');
            } else {
                this.nav.classList.remove('scrolled');
            }

            // Active nav link
            this.updateActiveNavLink();

            // Parallax for hero
            this.parallaxHero(scrollY);

            // Hide scroll indicator
            const scrollIndicator = document.getElementById('scrollIndicator');
            if (scrollIndicator) {
                scrollIndicator.style.opacity = Math.max(0, 1 - scrollY / 300);
            }

            lastScroll = scrollY;
        }, { passive: true });
    }

    parallaxHero(scrollY) {
        const heroContent = document.querySelector('.hero-content');
        const hero3d = document.getElementById('hero3d');

        if (heroContent && scrollY < window.innerHeight) {
            const progress = scrollY / window.innerHeight;
            heroContent.style.transform = `translateY(${scrollY * 0.3}px)`;
            heroContent.style.opacity = 1 - progress * 1.5;
        }

        if (hero3d && scrollY < window.innerHeight) {
            hero3d.style.transform = `translateY(${scrollY * 0.15}px) scale(${1 + scrollY * 0.0003})`;
        }
    }

    updateActiveNavLink() {
        const sections = document.querySelectorAll('.section');
        const scrollPos = window.scrollY + window.innerHeight / 3;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                this.navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // ========== Navigation ==========
    setupNavigation() {
        const hamburger = document.getElementById('hamburger');
        const mobileMenu = document.getElementById('mobileMenu');

        if (hamburger && mobileMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                mobileMenu.classList.toggle('open');
            });
        }
    }
}
