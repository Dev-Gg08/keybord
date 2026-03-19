/* ============================================
   KEYVAULT — Custom Cursor System
   Glowing cursor with smooth trailing movement
   ============================================ */

class CustomCursor {
    constructor() {
        this.dot = document.getElementById('cursorDot');
        this.ring = document.getElementById('cursorRing');
        this.trail = document.getElementById('cursorTrail');

        this.mouseX = 0;
        this.mouseY = 0;
        this.dotX = 0;
        this.dotY = 0;
        this.ringX = 0;
        this.ringY = 0;
        this.trailX = 0;
        this.trailY = 0;

        this.isHovering = false;
        this.isVisible = false;

        // Check for touch device
        this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
        if (this.isTouchDevice) return;

        this.init();
    }

    init() {
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
            if (!this.isVisible) {
                this.isVisible = true;
                document.body.classList.remove('cursor-hidden');
                // Snap to first position
                this.dotX = this.mouseX;
                this.dotY = this.mouseY;
                this.ringX = this.mouseX;
                this.ringY = this.mouseY;
                this.trailX = this.mouseX;
                this.trailY = this.mouseY;
            }
        });

        document.addEventListener('mouseenter', () => {
            this.isVisible = true;
            document.body.classList.remove('cursor-hidden');
        });

        document.addEventListener('mouseleave', () => {
            this.isVisible = false;
            document.body.classList.add('cursor-hidden');
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.add('cursor-click');
        });

        document.addEventListener('mouseup', () => {
            document.body.classList.remove('cursor-click');
        });

        // Hover detection
        this.setupHoverDetection();

        // Start animation loop
        this.animate();
    }

    setupHoverDetection() {
        const hoverTargets = document.querySelectorAll('[data-cursor="pointer"], a, button, input, .kb-key');

        const addHoverListeners = (el) => {
            el.addEventListener('mouseenter', () => {
                document.body.classList.add('cursor-hover');
                this.isHovering = true;
            });
            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('cursor-hover');
                this.isHovering = false;
            });
        };

        hoverTargets.forEach(addHoverListeners);

        // Observe for dynamically added elements
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        if (node.matches && (node.matches('[data-cursor="pointer"], a, button, input, .kb-key'))) {
                            addHoverListeners(node);
                        }
                        const children = node.querySelectorAll && node.querySelectorAll('[data-cursor="pointer"], a, button, input, .kb-key');
                        if (children) children.forEach(addHoverListeners);
                    }
                });
            });
        });

        observer.observe(document.body, { childList: true, subtree: true });
    }

    animate() {
        // Smooth follow with different speeds for each element
        const dotSpeed = 0.25;
        const ringSpeed = 0.12;
        const trailSpeed = 0.06;

        this.dotX += (this.mouseX - this.dotX) * dotSpeed;
        this.dotY += (this.mouseY - this.dotY) * dotSpeed;

        this.ringX += (this.mouseX - this.ringX) * ringSpeed;
        this.ringY += (this.mouseY - this.ringY) * ringSpeed;

        this.trailX += (this.mouseX - this.trailX) * trailSpeed;
        this.trailY += (this.mouseY - this.trailY) * trailSpeed;

        if (this.dot) {
            this.dot.style.left = this.dotX + 'px';
            this.dot.style.top = this.dotY + 'px';
        }
        if (this.ring) {
            this.ring.style.left = this.ringX + 'px';
            this.ring.style.top = this.ringY + 'px';
        }
        if (this.trail) {
            this.trail.style.left = this.trailX + 'px';
            this.trail.style.top = this.trailY + 'px';
        }

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize cursor when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new CustomCursor();
});
