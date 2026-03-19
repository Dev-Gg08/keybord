/* ============================================
   KEYVAULT — 3D Keyboard (Three.js)
   Hero floating keyboard — PROMINENT & VISIBLE
   ============================================ */

class Keyboard3D {
    constructor() {
        this.container = document.getElementById('hero3d');
        if (!this.container) return;

        this.mouse = { x: 0, y: 0 };
        this.targetRotation = { x: 0, y: 0 };
        this.currentRotation = { x: 0, y: 0 };
        this.isHovered = false;
        this.glowIntensity = 1.0;
        this.targetGlow = 1.0;
        this.colorIndex = 0;
        this.colorPalettes = [
            [0xa855f7, 0x6366f1, 0xec4899],
            [0x06b6d4, 0x3b82f6, 0x8b5cf6],
            [0xf43f5e, 0xf97316, 0xeab308],
            [0x22c55e, 0x10b981, 0x06b6d4],
            [0xf8fafc, 0xe2e8f0, 0x94a3b8],
        ];
        this.time = 0;
        this.keycapMaterials = [];

        this.init();
    }

    init() {
        this.scene = new THREE.Scene();

        // Camera — High Top-Down Angle
        this.camera = new THREE.PerspectiveCamera(
            45,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            100
        );
        this.camera.position.set(0, 6.5, 3.5);
        this.camera.lookAt(0, -0.5, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        this.container.appendChild(this.renderer.domElement);

        // Build the keyboard
        this.keyboardGroup = new THREE.Group();
        this.buildKeyboard();
        this.scene.add(this.keyboardGroup);

        // Lighting — BRIGHT
        this.setupLighting();

        // Under-glow
        this.setupUnderGlow();

        // Events
        this.setupEvents();

        // Animate
        this.animate();
    }

    buildKeyboard() {
        const caseW = 5.6;
        const caseD = 2.0;
        const caseH = 0.22;

        // === Keyboard Case ===
        const caseGeom = new THREE.BoxGeometry(caseW, caseH, caseD);
        const caseMat = new THREE.MeshPhysicalMaterial({
            color: 0x1e1e3a,
            metalness: 0.95,
            roughness: 0.12,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            reflectivity: 1,
        });
        this.keyboardCase = new THREE.Mesh(caseGeom, caseMat);
        this.keyboardCase.castShadow = true;
        this.keyboardCase.receiveShadow = true;
        this.keyboardGroup.add(this.keyboardCase);

        // === Beveled edge (frame strip) ===
        const frameGeom = new THREE.BoxGeometry(caseW + 0.08, 0.06, caseD + 0.08);
        const frameMat = new THREE.MeshPhysicalMaterial({
            color: 0x2d2d55,
            metalness: 1,
            roughness: 0.05,
            clearcoat: 1,
        });
        const frame = new THREE.Mesh(frameGeom, frameMat);
        frame.position.y = -caseH / 2;
        this.keyboardGroup.add(frame);

        // === Top plate ===
        const plateGeom = new THREE.BoxGeometry(caseW - 0.1, 0.03, caseD - 0.1);
        const plateMat = new THREE.MeshPhysicalMaterial({
            color: 0x28284a,
            metalness: 0.9,
            roughness: 0.1,
        });
        const plate = new THREE.Mesh(plateGeom, plateMat);
        plate.position.y = caseH / 2 + 0.015;
        this.keyboardGroup.add(plate);

        // === Keycaps ===
        this.keycaps = [];
        this.keycapMaterials = [];
        const keySize = 0.28;
        const keyH = 0.16;
        const gap = 0.04;
        const stride = keySize + gap;

        const layout = [
            { keys: 14, offset: 0, y: 0, widths: null },
            { keys: 14, offset: 0, y: 1, widths: null },
            { keys: 14, offset: 0.06, y: 2, widths: null },
            { keys: 13, offset: 0.14, y: 3, widths: null },
            { keys: 12, offset: 0.25, y: 4, widths: null },
            { keys: 8,  offset: 0.18, y: 5, widths: [0.36, 0.28, 0.28, 1.6, 0.28, 0.28, 0.28, 0.36] },
        ];

        const startX = -(caseW / 2) + 0.35;
        const startZ = -(caseD / 2) + 0.28;

        layout.forEach((row, ri) => {
            let xPos = startX + row.offset;

            const numKeys = row.widths ? row.widths.length : row.keys;

            for (let i = 0; i < numKeys; i++) {
                const w = row.widths ? row.widths[i] : keySize;
                const keyGeom = new THREE.BoxGeometry(w, keyH, keySize);

                // Brighter keycap colors
                const hue = (ri * 0.05 + i * 0.02) % 1;
                const keycapColor = new THREE.Color().setHSL(0.72, 0.15, 0.22 + ri * 0.01);

                const keyMat = new THREE.MeshPhysicalMaterial({
                    color: keycapColor,
                    metalness: 0.15,
                    roughness: 0.45,
                    clearcoat: 0.5,
                    clearcoatRoughness: 0.3,
                    emissive: new THREE.Color(0x000000),
                    emissiveIntensity: 0,
                });

                const key = new THREE.Mesh(keyGeom, keyMat);
                key.position.set(
                    xPos + w / 2,
                    caseH / 2 + keyH / 2 + 0.04,
                    startZ + row.y * stride
                );
                key.castShadow = true;

                this.keycaps.push(key);
                this.keycapMaterials.push(keyMat);
                this.keyboardGroup.add(key);

                // LED strip under each key
                const ledGeom = new THREE.PlaneGeometry(w * 0.7, keySize * 0.7);
                const ledMat = new THREE.MeshBasicMaterial({
                    color: 0xa855f7,
                    transparent: true,
                    opacity: 0.6,
                    side: THREE.DoubleSide,
                });
                const led = new THREE.Mesh(ledGeom, ledMat);
                led.position.set(
                    xPos + w / 2,
                    caseH / 2 + 0.04,
                    startZ + row.y * stride
                );
                led.rotation.x = -Math.PI / 2;
                this.keyboardGroup.add(led);

                // Store LED material for color animation
                if (!this.ledMaterials) this.ledMaterials = [];
                this.ledMaterials.push(ledMat);

                xPos += w + gap;
            }
        });

        // Position and angle the keyboard — FULL CENTER
        this.keyboardGroup.rotation.x = 0;
        this.keyboardGroup.rotation.y = 0;
        this.keyboardGroup.position.set(0, 0, 0);
        this.keyboardGroup.scale.set(1.2, 1.2, 1.2);
    }

    setupLighting() {
        // Strong ambient
        const ambient = new THREE.AmbientLight(0x8888bb, 0.6);
        this.scene.add(ambient);

        // Hemisphere light for natural fill
        const hemi = new THREE.HemisphereLight(0xb0b0ff, 0x202040, 0.5);
        this.scene.add(hemi);

        // Key light — bright and warm
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
        keyLight.position.set(4, 8, 4);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 2048;
        keyLight.shadow.mapSize.height = 2048;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 20;
        this.scene.add(keyLight);

        // Rim light from behind
        const rimLight = new THREE.DirectionalLight(0x8866ff, 0.6);
        rimLight.position.set(-2, 3, -5);
        this.scene.add(rimLight);

        // Top-down fill
        const topLight = new THREE.DirectionalLight(0xccccff, 0.4);
        topLight.position.set(0, 6, 0);
        this.scene.add(topLight);

        // === RGB Accent Point Lights — bright & colorful ===
        this.rgbLight1 = new THREE.PointLight(0xa855f7, 3.0, 10);
        this.rgbLight1.position.set(-2, -0.8, 0);
        this.scene.add(this.rgbLight1);

        this.rgbLight2 = new THREE.PointLight(0x6366f1, 2.5, 10);
        this.rgbLight2.position.set(2, -0.8, 0.5);
        this.scene.add(this.rgbLight2);

        this.rgbLight3 = new THREE.PointLight(0xec4899, 2.0, 10);
        this.rgbLight3.position.set(0, -0.8, -1);
        this.scene.add(this.rgbLight3);

        // Front fill RGB
        this.rgbLight4 = new THREE.PointLight(0x6366f1, 1.5, 8);
        this.rgbLight4.position.set(0, 2, 3);
        this.scene.add(this.rgbLight4);
    }

    setupUnderGlow() {
        // Large RGB glow plane under the keyboard
        const glowGeom = new THREE.PlaneGeometry(7, 3);
        this.glowMat = new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0.25,
        });
        this.underGlow = new THREE.Mesh(glowGeom, this.glowMat);
        this.underGlow.rotation.x = -Math.PI / 2;
        this.underGlow.position.y = -0.7;
        this.scene.add(this.underGlow);

        // Second glow ring (wider, more subtle)
        const glow2Geom = new THREE.PlaneGeometry(10, 5);
        const glow2Mat = new THREE.MeshBasicMaterial({
            color: 0x6366f1,
            transparent: true,
            opacity: 0.1,
        });
        const glow2 = new THREE.Mesh(glow2Geom, glow2Mat);
        glow2.rotation.x = -Math.PI / 2;
        glow2.position.y = -0.75;
        this.scene.add(glow2);

        // Shadow ground
        const shadowGeom = new THREE.PlaneGeometry(12, 6);
        const shadowMat = new THREE.ShadowMaterial({ opacity: 0.4 });
        const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = -0.8;
        shadowPlane.receiveShadow = true;
        this.scene.add(shadowPlane);
    }

    setupEvents() {
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        this.container.addEventListener('mouseenter', () => {
            this.isHovered = true;
            this.targetGlow = 1.8;
        });

        this.container.addEventListener('mouseleave', () => {
            this.isHovered = false;
            this.targetGlow = 1.0;
        });

        this.container.addEventListener('click', () => {
            this.colorIndex = (this.colorIndex + 1) % this.colorPalettes.length;
            this.updateColors();
            audioSystem.playClick();
        });

        window.addEventListener('resize', () => {
            if (!this.container) return;
            this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        });
    }

    updateColors() {
        const palette = this.colorPalettes[this.colorIndex];
        this.rgbLight1.color.setHex(palette[0]);
        this.rgbLight2.color.setHex(palette[1]);
        this.rgbLight3.color.setHex(palette[2]);
        this.rgbLight4.color.setHex(palette[1]);
        this.glowMat.color.setHex(palette[0]);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.time += 0.01;

        const palette = this.colorPalettes[this.colorIndex];

        // Subtle overhead rotation
        const autoRotY = Math.sin(this.time * 0.3) * 0.15;
        const autoRotX = Math.cos(this.time * 0.2) * 0.1 + 0.3; // Slight tilt forward

        // Mouse parallax tilt
        this.targetRotation.y = this.mouse.x * 0.25 + autoRotY;
        this.targetRotation.x = (this.mouse.y - 0.5) * 0.3 + autoRotX;

        // Smooth interpolation
        this.currentRotation.x += (this.targetRotation.x - this.currentRotation.x) * 0.035;
        this.currentRotation.y += (this.targetRotation.y - this.currentRotation.y) * 0.035;

        this.keyboardGroup.rotation.x = this.currentRotation.x;
        this.keyboardGroup.rotation.y = this.currentRotation.y;

        // Center floating
        this.keyboardGroup.position.y = Math.sin(this.time * 0.6) * 0.1;

        // Glow intensity lerp
        this.glowIntensity += (this.targetGlow - this.glowIntensity) * 0.04;
        this.rgbLight1.intensity = 3.0 * this.glowIntensity;
        this.rgbLight2.intensity = 2.5 * this.glowIntensity;
        this.rgbLight3.intensity = 2.0 * this.glowIntensity;
        this.rgbLight4.intensity = 1.5 * this.glowIntensity;
        this.glowMat.opacity = 0.25 * this.glowIntensity;

        // Animate RGB light positions in circle
        this.rgbLight1.position.x = Math.sin(this.time * 1.0) * 2.5;
        this.rgbLight1.position.z = Math.cos(this.time * 1.0) * 1.2;
        this.rgbLight2.position.x = Math.cos(this.time * 0.7) * 2.5;
        this.rgbLight2.position.z = Math.sin(this.time * 0.7) * 1.2;
        this.rgbLight3.position.z = Math.sin(this.time * 1.3) * 1.5;

        // Wave color on LED strips
        if (this.ledMaterials) {
            this.ledMaterials.forEach((mat, i) => {
                const phase = (i * 0.12) - this.time * 2.5;
                const t = (Math.sin(phase) + 1) / 2;

                const c1 = new THREE.Color(palette[0]);
                const c2 = new THREE.Color(palette[1]);
                const c3 = new THREE.Color(palette[2]);

                let color;
                if (t < 0.5) {
                    color = c1.clone().lerp(c2, t * 2);
                } else {
                    color = c2.clone().lerp(c3, (t - 0.5) * 2);
                }
                mat.color.copy(color);
                mat.opacity = 0.4 + (Math.sin(phase) + 1) * 0.3 * this.glowIntensity;
            });
        }

        // Keycap emissive — subtle glow matching LEDs
        this.keycapMaterials.forEach((mat, i) => {
            const phase = (i * 0.12) - this.time * 2.5;
            const t = (Math.sin(phase) + 1) / 2;

            const c1 = new THREE.Color(palette[0]);
            const c2 = new THREE.Color(palette[1]);
            const c3 = new THREE.Color(palette[2]);

            let emColor;
            if (t < 0.5) {
                emColor = c1.clone().lerp(c2, t * 2);
            } else {
                emColor = c2.clone().lerp(c3, (t - 0.5) * 2);
            }
            mat.emissive.copy(emColor);
            mat.emissiveIntensity = 0.08 + (Math.sin(phase) + 1) * 0.06;
        });

        this.renderer.render(this.scene, this.camera);
    }
}

/* ============================================
   Detail Section 3D — Keycap closeup
   ============================================ */
class KeycapDetail3D {
    constructor() {
        this.container = document.getElementById('detail3d');
        if (!this.container) return;

        this.time = 0;
        this.init();
    }

    init() {
        this.scene = new THREE.Scene();

        this.camera = new THREE.PerspectiveCamera(40, this.container.clientWidth / this.container.clientHeight, 0.1, 50);
        this.camera.position.set(0, 1.5, 3);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.3;
        this.container.appendChild(this.renderer.domElement);

        this.buildKeycap();
        this.setupLighting();
        this.setupResize();
        this.animate();
    }

    buildKeycap() {
        this.keycapGroup = new THREE.Group();

        // Main keycap body — rounded box shape
        const shape = new THREE.Shape();
        const w = 0.9;
        const h = 0.9;
        const r = 0.14;
        shape.moveTo(-w/2 + r, -h/2);
        shape.lineTo(w/2 - r, -h/2);
        shape.quadraticCurveTo(w/2, -h/2, w/2, -h/2 + r);
        shape.lineTo(w/2, h/2 - r);
        shape.quadraticCurveTo(w/2, h/2, w/2 - r, h/2);
        shape.lineTo(-w/2 + r, h/2);
        shape.quadraticCurveTo(-w/2, h/2, -w/2, h/2 - r);
        shape.lineTo(-w/2, -h/2 + r);
        shape.quadraticCurveTo(-w/2, -h/2, -w/2 + r, -h/2);

        const extrudeSettings = {
            depth: 0.55,
            bevelEnabled: true,
            bevelThickness: 0.06,
            bevelSize: 0.06,
            bevelOffset: 0,
            bevelSegments: 10,
        };

        const keycapGeom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        const keycapMat = new THREE.MeshPhysicalMaterial({
            color: 0x2f2f55,
            metalness: 0.1,
            roughness: 0.35,
            clearcoat: 0.9,
            clearcoatRoughness: 0.15,
        });

        const keycap = new THREE.Mesh(keycapGeom, keycapMat);
        keycap.rotation.x = -Math.PI / 2;
        keycap.position.y = 0.28;
        this.keycapGroup.add(keycap);

        // Legend (letter on top)
        const legendGeom = new THREE.PlaneGeometry(0.35, 0.35);
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'transparent';
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = '#e0e0f0';
        ctx.font = 'bold 140px "Inter", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('A', 128, 128);
        const legendTexture = new THREE.CanvasTexture(canvas);
        const legendMat = new THREE.MeshBasicMaterial({
            map: legendTexture,
            transparent: true,
        });
        const legend = new THREE.Mesh(legendGeom, legendMat);
        legend.position.y = 0.58;
        legend.rotation.x = -Math.PI / 2;
        this.keycapGroup.add(legend);

        // Switch stem underneath
        const stemGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 4);
        const stemMat = new THREE.MeshPhysicalMaterial({
            color: 0xa855f7,
            metalness: 0.2,
            roughness: 0.4,
            emissive: 0xa855f7,
            emissiveIntensity: 0.5,
        });
        const stem = new THREE.Mesh(stemGeom, stemMat);
        stem.position.y = -0.18;
        stem.rotation.y = Math.PI / 4;
        this.keycapGroup.add(stem);

        // Cross on top of stem
        const crossGeom1 = new THREE.BoxGeometry(0.12, 0.18, 0.02);
        const crossGeom2 = new THREE.BoxGeometry(0.02, 0.18, 0.12);
        const crossMat = new THREE.MeshPhysicalMaterial({
            color: 0xa855f7,
            emissive: 0xa855f7,
            emissiveIntensity: 0.4,
        });
        const cross1 = new THREE.Mesh(crossGeom1, crossMat);
        const cross2 = new THREE.Mesh(crossGeom2, crossMat);
        cross1.position.y = 0.05;
        cross2.position.y = 0.05;
        this.keycapGroup.add(cross1);
        this.keycapGroup.add(cross2);

        // LED glow under keycap
        const ledGlowGeom = new THREE.PlaneGeometry(0.6, 0.6);
        const ledGlowMat = new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
        });
        const ledGlow = new THREE.Mesh(ledGlowGeom, ledGlowMat);
        ledGlow.rotation.x = -Math.PI / 2;
        ledGlow.position.y = -0.02;
        this.keycapGroup.add(ledGlow);
        this.ledGlowMat = ledGlowMat;

        this.scene.add(this.keycapGroup);
    }

    setupLighting() {
        const ambient = new THREE.AmbientLight(0x606080, 0.6);
        this.scene.add(ambient);

        const mainLight = new THREE.DirectionalLight(0xffffff, 1.0);
        mainLight.position.set(2, 4, 3);
        this.scene.add(mainLight);

        const accentLight = new THREE.PointLight(0xa855f7, 2.5, 8);
        accentLight.position.set(-1.5, -1, 1.5);
        this.scene.add(accentLight);

        const accentLight2 = new THREE.PointLight(0xec4899, 1.5, 8);
        accentLight2.position.set(1.5, 1, -1);
        this.scene.add(accentLight2);

        const rimLight = new THREE.PointLight(0x6366f1, 1.0, 8);
        rimLight.position.set(0, -2, -2);
        this.scene.add(rimLight);
    }

    setupResize() {
        window.addEventListener('resize', () => {
            if (!this.container) return;
            this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.time += 0.01;

        if (this.keycapGroup) {
            this.keycapGroup.rotation.y = this.time * 0.4;
            this.keycapGroup.position.y = Math.sin(this.time * 0.8) * 0.06;
        }

        if (this.ledGlowMat) {
            this.ledGlowMat.opacity = 0.3 + Math.sin(this.time * 2) * 0.2;
        }

        this.renderer.render(this.scene, this.camera);
    }
}
