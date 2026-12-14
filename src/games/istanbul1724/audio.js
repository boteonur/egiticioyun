// Web Audio API Prosedürel 1724 İstanbul Atmosfer & Efekt Ses Motoru

export class IstanbulAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.fountainGain = null;
    this.musicTimer = null;
    this.started = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startAmbience() {
    if (this.started || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.started = true;

    // 1) Çeşme suyu uğultusu (mesafeye göre güncellenen düşük-geçişli beyaz gürültü)
    try {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900;
      filter.Q.value = 0.9;

      const gain = ctx.createGain();
      gain.gain.value = 0.012;

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start();
      this.fountainGain = gain;
      this.fountainNode = whiteNoise;
    } catch {
      // Ignore audio failures
    }

    // 2) Huzurlu Hicaz/Nihavend esintili yumuşak ud/kanun tınıları
    const scaleHz = [293.66, 329.63, 349.23, 440.0, 466.16, 587.33, 659.25];
    let step = 0;
    const playSoftPluck = () => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = scaleHz[(step * 2 + Math.floor(Math.random() * 3)) % scaleHz.length];
      step += 1;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.024, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 2.0);
    };

    this.musicTimer = setInterval(playSoftPluck, 2900);
  }

  updateSpatialFountain(distanceToFountain) {
    if (!this.fountainGain || !this.ctx) return;
    if (this.muted) {
      this.fountainGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      return;
    }
    const proximity = Math.max(0, 1 - distanceToFountain / 22);
    const targetVol = 0.003 + proximity * proximity * 0.042;
    this.fountainGain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.15);
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.fountainGain && this.ctx) {
      this.fountainGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.012,
        this.ctx.currentTime,
        0.1
      );
    }
  }

  playStep(isZeynep = false, isRunning = false, isCrouching = false) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const baseFreq = isZeynep ? 210 : 145;
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 28, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.06);

    const vol = isCrouching ? 0.02 : isRunning ? 0.06 : 0.038;
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playSfx(type) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const tone = (freq, dur, wave = 'sine', vol = 0.08, delay = 0) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.03);
    };

    switch (type) {
      case 'jump':
        tone(220, 0.14, 'triangle', 0.07);
        tone(340, 0.12, 'triangle', 0.05, 0.04);
        break;
      case 'switch':
        tone(392, 0.15, 'sine', 0.07, 0);
        tone(587.33, 0.22, 'sine', 0.08, 0.08);
        break;
      case 'talk':
        tone(440, 0.12, 'triangle', 0.06, 0);
        tone(523.25, 0.14, 'triangle', 0.05, 0.06);
        break;
      case 'pickup':
        tone(523.25, 0.18, 'triangle', 0.09, 0);
        tone(659.25, 0.18, 'triangle', 0.09, 0.09);
        tone(783.99, 0.34, 'sine', 0.1, 0.18);
        break;
      case 'relic':
        [440, 554.37, 659.25, 880].forEach((f, idx) =>
          tone(f, 0.45, 'triangle', 0.1, idx * 0.1)
        );
        break;
      case 'brainstorm':
        tone(392, 0.2, 'sine', 0.08, 0);
        tone(493.88, 0.22, 'sine', 0.08, 0.09);
        tone(587.33, 0.3, 'triangle', 0.09, 0.18);
        break;
      case 'portal':
        [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((f, idx) =>
          tone(f, 1.1, 'triangle', 0.1, idx * 0.12)
        );
        break;
      case 'bump':
        tone(125, 0.12, 'sawtooth', 0.05);
        break;
      default:
        tone(480, 0.1, 'sine', 0.05);
        break;
    }
  }

  dispose() {
    clearInterval(this.musicTimer);
    try {
      this.fountainNode?.stop();
    } catch {
      // Ignore
    }
    try {
      this.ctx?.close();
    } catch {
      // Ignore
    }
    this.ctx = null;
    this.started = false;
  }
}
