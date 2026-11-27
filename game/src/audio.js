// Turkey Run — all sound is synthesized with WebAudio, no audio files.
// One clear job: gobbles, dings, thuds and a little banjo-ish loop.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
    // A cheerful autumn walk: C major pentatonic, two bars.
    this.melody = [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 659, 0, 784, 880, 784, 0];
  }

  // Browsers only allow audio after a user gesture; call from one.
  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, vol) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(gain).connect(this.ctx.destination);
    src.start(t);
  }

  jump() {
    this.tone(320, 0.16, 'sine', 0.18, 620);
  }

  corn() {
    this.tone(880, 0.09, 'triangle', 0.16);
    this.tone(1318, 0.12, 'triangle', 0.12);
  }

  gobble() {
    // A turkey gobble: three quick pitch wobbles.
    for (let i = 0; i < 3; i++) {
      setTimeout(() => this.tone(240, 0.1, 'sawtooth', 0.1, 140), i * 110);
    }
  }

  stumble() {
    this.noise(0.18, 0.22);
    this.tone(180, 0.2, 'square', 0.1, 90);
  }

  hit() {
    this.noise(0.25, 0.3);
    this.tone(140, 0.3, 'sawtooth', 0.16, 60);
  }

  caught() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.3, 'triangle', 0.16), i * 220);
    });
  }

  escaped() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.22, 'triangle', 0.16), i * 130);
    });
  }

  // Call every frame with dt; plays the loop quietly while running.
  updateMusic(dt, playing) {
    if (!this.ctx || this.muted || !playing) return;
    this.musicTimer -= dt;
    if (this.musicTimer <= 0) {
      this.musicTimer = 0.26;
      const note = this.melody[this.musicStep % this.melody.length];
      this.musicStep++;
      if (note) this.tone(note, 0.22, 'triangle', 0.045);
    }
  }
}
