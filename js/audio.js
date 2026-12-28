export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.rainNode = null;
    this.rainGain = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    if (!this.rainNode) {
      this.startRainAmbience();
    }
    return this.ctx;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(enabled ? 0.035 : 0, this.ctx.currentTime, 0.08);
    }
  }

  startRainAmbience() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = this.enabled ? 0.035 : 0;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();

    this.rainNode = noise;
    this.rainGain = gain;
  }

  playTone(freq, duration = 0.09, type = "square", volume = 0.06, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playJump() {
    this.playTone(260, 0.12, "triangle", 0.08, 520);
  }

  playLand() {
    this.playTone(130, 0.06, "sine", 0.06, 70);
  }

  playActivate() {
    this.playTone(540, 0.1, "square", 0.06, 860);
  }

  playDoorOpen() {
    this.playTone(440, 0.18, "triangle", 0.08, 880);
  }

  playSplash() {
    this.playTone(180, 0.22, "sawtooth", 0.07, 65);
  }

  playClick(freq = 520) {
    this.playTone(freq, 0.07, "square", 0.05);
  }
}
