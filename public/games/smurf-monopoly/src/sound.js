class SoundManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.14, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playHop() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playDice() {
    for (let i = 0; i < 5; i++) {
      this.playTone(220 + Math.random() * 260, 0.06, 'triangle', 0.1, i * 0.07);
    }
  }

  playCoin() {
    this.playTone(587.33, 0.12, 'sine', 0.14, 0);
    this.playTone(880, 0.18, 'sine', 0.15, 0.09);
    this.playTone(1174.66, 0.24, 'triangle', 0.12, 0.18);
  }

  playBuild() {
    this.playTone(392, 0.1, 'triangle', 0.14, 0);
    this.playTone(523.25, 0.12, 'triangle', 0.15, 0.08);
    this.playTone(659.25, 0.18, 'sine', 0.16, 0.17);
  }

  playAttack() {
    // Villain ominous descend + cat hiss sweep
    this.playTone(260, 0.22, 'sawtooth', 0.12, 0);
    this.playTone(195, 0.28, 'sawtooth', 0.13, 0.14);
    this.playTone(145, 0.35, 'sawtooth', 0.14, 0.3);
  }

  playShield() {
    this.playTone(523.25, 0.14, 'sine', 0.14, 0);
    this.playTone(659.25, 0.14, 'sine', 0.14, 0.08);
    this.playTone(1046.5, 0.32, 'sine', 0.15, 0.16);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.12, 0.24, 0.38, 0.56, 0.7];
    notes.forEach((n, idx) => this.playTone(n, 0.28, 'triangle', 0.16, delays[idx]));
  }
}

export const sound = new SoundManager();
