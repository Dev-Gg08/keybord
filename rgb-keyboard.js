/* ============================================
   KEYVAULT — RGB Keyboard Preview
   Interactive 2D keyboard with RGB effects
   ============================================ */

class RGBKeyboard {
    constructor() {
        this.keys = document.querySelectorAll('.kb-key');
        this.preview = document.getElementById('keyboardPreview');
        if (!this.preview) return;

        this.mode = 'wave';
        this.colors = ['#a855f7', '#6366f1', '#ec4899'];
        this.brightness = 0.8;
        this.speed = 5;
        this.time = 0;
        this.animationId = null;

        this.init();
    }

    init() {
        this.setupModeButtons();
        this.setupColorPresets();
        this.setupSliders();
        this.setupKeyInteraction();
        this.startAnimation();
    }

    setupModeButtons() {
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.mode = btn.dataset.mode;
                audioSystem.playClick();
            });
        });
    }

    setupColorPresets() {
        document.querySelectorAll('.color-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.color-preset').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.colors = JSON.parse(btn.dataset.colors);
                audioSystem.playClick();
            });
        });
    }

    setupSliders() {
        const brightnessSlider = document.getElementById('brightnessSlider');
        const speedSlider = document.getElementById('speedSlider');
        const brightnessValue = document.getElementById('brightnessValue');
        const speedValue = document.getElementById('speedValue');

        if (brightnessSlider) {
            brightnessSlider.addEventListener('input', (e) => {
                this.brightness = e.target.value / 100;
                if (brightnessValue) brightnessValue.textContent = e.target.value + '%';
            });
        }

        if (speedSlider) {
            speedSlider.addEventListener('input', (e) => {
                this.speed = parseInt(e.target.value);
                if (speedValue) speedValue.textContent = e.target.value;
            });
        }
    }

    setupKeyInteraction() {
        this.keys.forEach(key => {
            key.addEventListener('click', () => {
                // Reactive effect
                key.style.transform = 'translateY(2px) scale(0.95)';
                key.style.boxShadow = `0 0 15px ${this.colors[0]}, inset 0 0 8px ${this.colors[0]}`;

                // Sound
                audioSystem.playKeyClick(0.8 + Math.random() * 0.4);

                setTimeout(() => {
                    key.style.transform = '';
                    key.style.boxShadow = '';
                }, 150);
            });

            key.addEventListener('mouseenter', () => {
                if (this.mode === 'reactive') {
                    key.style.boxShadow = `0 0 12px ${this.colors[0]}`;
                }
                audioSystem.playHover();
            });

            key.addEventListener('mouseleave', () => {
                if (this.mode === 'reactive') {
                    key.style.boxShadow = '';
                }
            });
        });
    }

    startAnimation() {
        const animate = () => {
            this.time += 0.016 * (this.speed / 5);
            this.updateKeys();
            this.animationId = requestAnimationFrame(animate);
        };
        animate();
    }

    updateKeys() {
        this.keys.forEach((key, index) => {
            const row = Math.floor(index / 14);
            const col = index % 14;
            let color;

            switch (this.mode) {
                case 'wave':
                    color = this.getWaveColor(col, row);
                    break;
                case 'breathe':
                    color = this.getBreatheColor();
                    break;
                case 'reactive':
                    // Handled by mouse events
                    color = null;
                    break;
                case 'static':
                    color = this.colors[0];
                    break;
                default:
                    color = this.colors[0];
            }

            if (color) {
                const opacity = this.brightness;
                key.style.borderBottomColor = color;
                key.style.borderBottomWidth = '2px';
                key.style.borderBottomStyle = 'solid';
                key.style.textShadow = `0 0 8px ${color}`;
                key.style.color = this.mixColor(color, '#ffffff', 0.7);
                key.style.setProperty('--key-glow', color);
                // Glow under key
                key.style.boxShadow = `0 2px 8px ${this.hexToRgba(color, 0.3 * opacity)}`;
            } else if (this.mode === 'reactive') {
                key.style.borderBottomColor = `rgba(168, 85, 247, ${0.1 * this.brightness})`;
                key.style.borderBottomWidth = '2px';
                key.style.borderBottomStyle = 'solid';
                key.style.textShadow = '';
                key.style.color = '';
            }
        });
    }

    getWaveColor(col, row) {
        const phase = (col + row * 0.5) * 0.3 - this.time * 2;
        const t = (Math.sin(phase) + 1) / 2; // 0 to 1

        // Interpolate between colors
        if (t < 0.5) {
            return this.lerpColor(this.colors[0], this.colors[1], t * 2);
        } else {
            return this.lerpColor(this.colors[1], this.colors[2], (t - 0.5) * 2);
        }
    }

    getBreatheColor() {
        const t = (Math.sin(this.time * 1.5) + 1) / 2;
        const opacity = 0.2 + t * 0.8;
        return this.hexToRgba(this.colors[0], opacity * this.brightness);
    }

    // Color utilities
    lerpColor(color1, color2, t) {
        const c1 = this.hexToRgb(color1);
        const c2 = this.hexToRgb(color2);
        const r = Math.round(c1.r + (c2.r - c1.r) * t);
        const g = Math.round(c1.g + (c2.g - c1.g) * t);
        const b = Math.round(c1.b + (c2.b - c1.b) * t);
        return `rgb(${r}, ${g}, ${b})`;
    }

    mixColor(color1, color2, amount) {
        const c1 = this.hexToRgb(color1);
        const c2 = this.hexToRgb(color2);
        if (!c1 || !c2) return color1;
        const r = Math.round(c1.r + (c2.r - c1.r) * amount);
        const g = Math.round(c1.g + (c2.g - c1.g) * amount);
        const b = Math.round(c1.b + (c2.b - c1.b) * amount);
        return `rgb(${r}, ${g}, ${b})`;
    }

    hexToRgb(hex) {
        if (!hex) return { r: 168, g: 85, b: 247 };
        // Handle rgb() format
        if (hex.startsWith('rgb')) {
            const match = hex.match(/(\d+)/g);
            if (match) return { r: parseInt(match[0]), g: parseInt(match[1]), b: parseInt(match[2]) };
        }
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 168, g: 85, b: 247 };
    }

    hexToRgba(hex, alpha) {
        const rgb = this.hexToRgb(hex);
        return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
    }
}
