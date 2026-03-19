/* ============================================
   KEYVAULT — Main Application
   Initializes all systems and handles global events
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ========== Preloader ==========
    const preloader = document.getElementById('preloader');
    const preloaderProgress = document.getElementById('preloaderProgress');
    const preloaderText = document.getElementById('preloaderText');

    let progress = 0;
    const loadingMessages = [
        'Loading Experience...',
        'Initializing 3D Engine...',
        'Loading RGB Profiles...',
        'Preparing Animations...',
        'Almost Ready...',
        'Welcome to KEYVAULT'
    ];

    const preloadInterval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress > 100) progress = 100;

        if (preloaderProgress) {
            preloaderProgress.style.width = progress + '%';
        }

        const msgIndex = Math.min(Math.floor(progress / 20), loadingMessages.length - 1);
        if (preloaderText) {
            preloaderText.textContent = loadingMessages[msgIndex];
        }

        if (progress >= 100) {
            clearInterval(preloadInterval);
            setTimeout(() => {
                if (preloader) preloader.classList.add('hidden');
                initApp();
            }, 500);
        }
    }, 200);

    function initApp() {
        // Initialize all systems
        const animSystem = new AnimationSystem();
        const keyboard3d = new Keyboard3D();
        const keycapDetail = new KeycapDetail3D();
        const rgbKeyboard = new RGBKeyboard();

        // ========== Sound Toggle ==========
        const soundToggle = document.getElementById('soundToggle');
        const soundOn = soundToggle?.querySelector('.sound-on');
        const soundOff = soundToggle?.querySelector('.sound-off');

        if (soundToggle) {
            soundToggle.addEventListener('click', () => {
                const enabled = audioSystem.toggle();
                if (soundOn) soundOn.style.display = enabled ? 'block' : 'none';
                if (soundOff) soundOff.style.display = enabled ? 'none' : 'block';

                if (enabled) {
                    audioSystem.playClick();
                }
            });
        }

        // ========== Switch Sound Buttons ==========
        document.querySelectorAll('.switch-play-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const soundType = btn.dataset.sound;

                // Temporarily enable audio for preview
                const wasEnabled = audioSystem.enabled;
                if (!audioSystem.initialized) audioSystem.init();
                audioSystem.enabled = true;

                switch (soundType) {
                    case 'red':
                        audioSystem.playRedSwitch();
                        break;
                    case 'blue':
                        audioSystem.playBlueSwitch();
                        break;
                    case 'brown':
                        audioSystem.playBrownSwitch();
                        break;
                }

                if (!wasEnabled) {
                    setTimeout(() => { audioSystem.enabled = wasEnabled; }, 200);
                }

                // Visual feedback
                btn.style.transform = 'scale(0.9)';
                setTimeout(() => { btn.style.transform = ''; }, 150);
            });
        });

        // ========== Hover Sounds ==========
        document.querySelectorAll('[data-cursor="pointer"]').forEach(el => {
            el.addEventListener('mouseenter', () => {
                audioSystem.playHover();
            });
        });

        // ========== Add to Cart Buttons ==========
        document.querySelectorAll('.btn-product').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                showToast('Added to cart! 🎉');
                audioSystem.playClick();

                // Button animation
                btn.style.transform = 'scale(0.95)';
                setTimeout(() => { btn.style.transform = ''; }, 200);
            });
        });

        // ========== Buy Now Button ==========
        const buyNowBtn = document.getElementById('buyNowBtn');
        if (buyNowBtn) {
            buyNowBtn.addEventListener('click', () => {
                const productSection = document.getElementById('product');
                if (productSection) {
                    window.scrollTo({
                        top: productSection.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
                audioSystem.playClick();
            });
        }

        // ========== Explore Button ==========
        const exploreBtn = document.getElementById('exploreBtn');
        if (exploreBtn) {
            exploreBtn.addEventListener('click', () => {
                const featuresSection = document.getElementById('features');
                if (featuresSection) {
                    window.scrollTo({
                        top: featuresSection.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
                audioSystem.playClick();
            });
        }

        // ========== CTA Form ==========
        const ctaForm = document.getElementById('ctaForm');
        if (ctaForm) {
            ctaForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const emailInput = document.getElementById('emailInput');
                if (emailInput && emailInput.value) {
                    showToast('Welcome aboard! Check your email. ✉️');
                    emailInput.value = '';
                    audioSystem.playClick();
                }
            });
        }

        // ========== Switch Cards Hover ==========
        document.querySelectorAll('.switch-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                const switchType = card.dataset.switch;
                // Slight scale
                card.style.transform = 'translateY(-5px)';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });

        // ========== Keyboard typing listener ==========
        document.addEventListener('keydown', (e) => {
            const kbKey = document.querySelector(`.kb-key[data-key="${e.key.toLowerCase()}"]`);
            if (kbKey) {
                kbKey.style.transform = 'translateY(2px) scale(0.95)';
                kbKey.style.background = 'rgba(168, 85, 247, 0.2)';
                kbKey.style.borderColor = 'rgba(168, 85, 247, 0.5)';
                audioSystem.playKeyClick();
            }
        });

        document.addEventListener('keyup', (e) => {
            const kbKey = document.querySelector(`.kb-key[data-key="${e.key.toLowerCase()}"]`);
            if (kbKey) {
                kbKey.style.transform = '';
                kbKey.style.background = '';
                kbKey.style.borderColor = '';
            }
        });

        console.log('%c KEYVAULT ', 'background: linear-gradient(135deg, #a855f7, #ec4899); color: white; font-size: 16px; padding: 8px 16px; border-radius: 8px; font-weight: bold;', 'Premium Mechanical Keyboards — keyvault.com');
    }

    // ========== Toast Notification ==========
    function showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        if (!toast || !toastMessage) return;

        toastMessage.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
});
