/* ============================================
   KEYVAULT — Audio System
   Sound effects for hover, click, and typing
   ============================================ */

class AudioSystem {
    constructor() {
        this.enabled = false;
        this.context = null;
        this.masterGain = null;
        this.volume = 0.15;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.context.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.context.destination);
            this.initialized = true;
        } catch (e) {
            console.warn('Audio not supported:', e);
        }
    }

    toggle() {
        if (!this.initialized) this.init();
        this.enabled = !this.enabled;
        return this.enabled;
    }

    // Synthesize a mechanical key click sound
    playKeyClick(pitch = 1) {
        if (!this.enabled || !this.initialized) return;
        if (this.context.state === 'suspended') this.context.resume();

        const now = this.context.currentTime;

        // Click oscillator
        const osc = this.context.createOscillator();
        const oscGain = this.context.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(200 * pitch, now + 0.05);
        oscGain.gain.setValueAtTime(0.08, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(oscGain);
        oscGain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.06);

        // Noise burst (click texture)
        const bufferSize = this.context.sampleRate * 0.03;
        const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }
        const noise = this.context.createBufferSource();
        const noiseGain = this.context.createGain();
        const noiseFilter = this.context.createBiquadFilter();
        noise.buffer = buffer;
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = 3000;
        noiseFilter.Q.value = 1;
        noiseGain.gain.setValueAtTime(0.12, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.masterGain);
        noise.start(now);
    }

    // Different switch sounds
    playRedSwitch() {
        if (!this.enabled || !this.initialized) return;
        if (this.context.state === 'suspended') this.context.resume();
        const now = this.context.currentTime;

        // Smooth linear - soft thud
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    playBlueSwitch() {
        if (!this.enabled || !this.initialized) return;
        if (this.context.state === 'suspended') this.context.resume();
        const now = this.context.currentTime;

        // Clicky - sharp with extra click
        for (let i = 0; i < 2; i++) {
            const delay = i * 0.03;
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(1200 - i * 400, now + delay);
            osc.frequency.exponentialRampToValueAtTime(300, now + delay + 0.04);
            gain.gain.setValueAtTime(0.08, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.06);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now + delay);
            osc.stop(now + delay + 0.08);
        }
    }

    playBrownSwitch() {
        if (!this.enabled || !this.initialized) return;
        if (this.context.state === 'suspended') this.context.resume();
        const now = this.context.currentTime;

        // Tactile bump - medium
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.1);

        // Small click
        const osc2 = this.context.createOscillator();
        const gain2 = this.context.createGain();
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(900, now + 0.015);
        osc2.frequency.exponentialRampToValueAtTime(250, now + 0.045);
        gain2.gain.setValueAtTime(0.04, now + 0.015);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc2.connect(gain2);
        gain2.connect(this.masterGain);
        osc2.start(now + 0.015);
        osc2.stop(now + 0.06);
    }

    // Subtle hover sound
    playHover() {
        if (!this.enabled || !this.initialized) return;
        if (this.context.state === 'suspended') this.context.resume();
        const now = this.context.currentTime;

        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    // Click sound
    playClick() {
        if (!this.enabled || !this.initialized) return;
        if (this.context.state === 'suspended') this.context.resume();
        const now = this.context.currentTime;

        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.1);
    }
}

// Global instance
const audioSystem = new AudioSystem();
