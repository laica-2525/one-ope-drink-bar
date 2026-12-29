/**
 * Web Audio API 効果音エンジン
 * 外部音声ファイル不要で、ブラウザ上で直接効果音を合成します。
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq, type = 'sine', duration = 0.12, volume = 0.18, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playServe(combo) {
    const pitchStep = Math.min(combo, 18);
    const base = 440 * Math.pow(1.045, pitchStep);
    this.playTone(base, 'triangle', 0.09, 0.2, 0);
    this.playTone(base * 1.25, 'sine', 0.12, 0.16, 0.045);
  }

  playToggle(isOn) {
    this.playTone(isOn ? 680 : 420, 'sine', 0.06, 0.12);
  }

  playFever() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this.playTone(n, 'triangle', 0.18, 0.22, i * 0.07);
    });
  }

  playFeintBonus() {
    this.playTone(880, 'sine', 0.1, 0.2, 0);
    this.playTone(1174.66, 'triangle', 0.14, 0.22, 0.06);
    this.playTone(1567.98, 'sine', 0.18, 0.2, 0.12);
  }

  playMiss() {
    this.playTone(150, 'sawtooth', 0.22, 0.22, 0);
    this.playTone(115, 'square', 0.26, 0.18, 0.05);
  }

  playAlcoholAlert() {
    this.playTone(720, 'sawtooth', 0.12, 0.24, 0);
    this.playTone(460, 'sawtooth', 0.14, 0.24, 0.11);
    this.playTone(720, 'sawtooth', 0.12, 0.24, 0.22);
    this.playTone(380, 'square', 0.22, 0.22, 0.33);
  }

  playLastOrder() {
    this.playTone(1174.66, 'sine', 0.28, 0.22, 0);
    this.playTone(1567.98, 'sine', 0.4, 0.22, 0.12);
  }

  playFinish() {
    this.playTone(392, 'triangle', 0.5, 0.24, 0);
    this.playTone(293.66, 'sawtooth', 0.65, 0.16, 0.08);
    this.playTone(196, 'sine', 0.85, 0.25, 0.16);
  }
}

export const sound = new SoundEngine();
