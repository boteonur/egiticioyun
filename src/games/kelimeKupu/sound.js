export class KelimeKupuSound {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.28);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.08));
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  playTone({
    freq = 440,
    endFreq = null,
    type = 'sine',
    duration = 0.14,
    volume = 0.08,
    delay = 0,
    attack = 0.008,
  }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  // Ahşap vurma / sürtünme dokusunu üreten bant geçiren gürültü katmanı
  playWoodClick({
    filterFreq = 950,
    q = 3.2,
    duration = 0.055,
    volume = 0.16,
    delay = 0,
  }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const start = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, start);
    filter.Q.setValueAtTime(q, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(start);
    src.stop(start + duration + 0.02);
  }

  // Sıcak marimba/kalimba ahşap çınlaması
  playMarimbaNote(freq, volume = 0.085, duration = 0.28, delay = 0) {
    this.playTone({ freq, type: 'sine', duration, volume, delay, attack: 0.005 });
    this.playTone({ freq: freq * 4, type: 'triangle', duration: duration * 0.22, volume: volume * 0.2, delay, attack: 0.003 });
    this.playWoodClick({ filterFreq: Math.min(2400, freq * 2.2), q: 5, duration: 0.03, volume: volume * 0.55, delay });
  }

  playMove() {
    this.playWoodClick({ filterFreq: 760, q: 2.8, duration: 0.04, volume: 0.12 });
    this.playTone({ freq: 240, endFreq: 295, type: 'sine', duration: 0.05, volume: 0.035 });
  }

  playRotate() {
    // Net ahşap blok çevirme tıkırtısı
    this.playWoodClick({ filterFreq: 1180, q: 4.0, duration: 0.055, volume: 0.18 });
    this.playWoodClick({ filterFreq: 1620, q: 4.5, duration: 0.045, volume: 0.11, delay: 0.042 });
    this.playMarimbaNote(392, 0.055, 0.12, 0);
    this.playMarimbaNote(523.25, 0.045, 0.13, 0.038);
  }

  playShift(clockwise = true) {
    if (clockwise) {
      this.playMarimbaNote(493.88, 0.055, 0.14, 0);
      this.playMarimbaNote(659.25, 0.05, 0.16, 0.045);
    } else {
      this.playMarimbaNote(659.25, 0.055, 0.14, 0);
      this.playMarimbaNote(493.88, 0.05, 0.16, 0.045);
    }
  }

  playDropStart() {
    this.playWoodClick({ filterFreq: 520, q: 1.8, duration: 0.11, volume: 0.15 });
    this.playTone({ freq: 380, endFreq: 135, type: 'triangle', duration: 0.14, volume: 0.055 });
  }

  // Bir küp diğerlerinden kopup yüzeye oturduğunda çıkan tok ahşap sesi
  playDetachLand(comboIndex = 0) {
    const pitchScale = Math.pow(1.1, Math.min(5, comboIndex));
    this.playWoodClick({ filterFreq: 680 * pitchScale, q: 4.2, duration: 0.055, volume: 0.22 });
    this.playTone({
      freq: 205 * pitchScale,
      endFreq: 98 * pitchScale,
      type: 'sine',
      duration: 0.095,
      volume: 0.12,
      attack: 0.004,
    });
  }

  playLand() {
    this.playWoodClick({ filterFreq: 540, q: 3.4, duration: 0.068, volume: 0.25 });
    this.playTone({ freq: 155, endFreq: 64, type: 'sine', duration: 0.13, volume: 0.14, attack: 0.004 });
    this.playMarimbaNote(220, 0.045, 0.12, 0.01);
  }

  playWordFound(length = 3, wave = 1) {
    const boost = Math.pow(1.06, Math.min(8, (wave - 1) * 2));
    const chord = length >= 6
      ? [392, 493.88, 587.33, 783.99, 987.77]
      : length >= 5
        ? [392, 493.88, 587.33, 783.99]
        : [349.23, 440, 523.25, 698.46];

    chord.forEach((n, idx) => {
      this.playMarimbaNote(n * boost, 0.085, 0.42, idx * 0.055);
    });

    // 5+ harfli bonus kelimelerde veya zincirlerde sıcak altın zil ışıltısı
    if (length >= 5 || wave >= 2) {
      this.playTone({
        freq: chord[chord.length - 1] * 2 * boost,
        type: 'sine',
        duration: 0.55,
        volume: 0.045,
        delay: chord.length * 0.055,
      });
    }
  }

  playVanish(isBig = false) {
    this.playWoodClick({ filterFreq: 1450, q: 2.2, duration: 0.11, volume: isBig ? 0.24 : 0.18 });
    this.playWoodClick({ filterFreq: 980, q: 3.1, duration: 0.1, volume: 0.15, delay: 0.04 });
    this.playTone({ freq: 880, endFreq: 260, type: 'triangle', duration: 0.22, volume: 0.065 });
    this.playTone({ freq: 1320, endFreq: 1760, type: 'sine', duration: 0.22, volume: 0.04, delay: 0.03 });
    if (isBig) {
      this.playTone({ freq: 130, endFreq: 52, type: 'sine', duration: 0.26, volume: 0.14 });
    }
  }

  playCascadeLand() {
    this.playWoodClick({ filterFreq: 640, q: 4.5, duration: 0.05, volume: 0.16 });
    this.playTone({ freq: 185, endFreq: 92, type: 'sine', duration: 0.095, volume: 0.09 });
  }

  playJokerOpen() {
    this.playMarimbaNote(587.33, 0.065, 0.25, 0);
    this.playMarimbaNote(783.99, 0.065, 0.3, 0.055);
    this.playTone({ freq: 1174.66, type: 'sine', duration: 0.35, volume: 0.045, delay: 0.1 });
  }

  playJokerConfirm() {
    this.playWoodClick({ filterFreq: 1320, q: 4.5, duration: 0.055, volume: 0.2 });
    this.playMarimbaNote(523.25, 0.08, 0.28, 0);
    this.playMarimbaNote(659.25, 0.08, 0.3, 0.05);
    this.playMarimbaNote(1046.5, 0.085, 0.38, 0.1);
    this.playTone({ freq: 1567.98, type: 'sine', duration: 0.42, volume: 0.045, delay: 0.14 });
  }

  playRankUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playMarimbaNote(f, 0.085, 0.42, idx * 0.07);
    });
    this.playTone({ freq: 1567.98, type: 'sine', duration: 0.65, volume: 0.055, delay: 0.34 });
  }

  playKarmaExchange() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playMarimbaNote(f, 0.08, 0.34, idx * 0.055);
    });
    this.playTone({ freq: 1318.5, type: 'sine', duration: 0.48, volume: 0.05, delay: 0.2 });
  }

  playKarmaShuffle() {
    // Sihirli yükselen arp / marimba süpürme sesi
    const scale = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    scale.forEach((f, idx) => {
      this.playTone({
        freq: f,
        endFreq: f * 1.03,
        type: 'sine',
        duration: 0.32,
        volume: 0.06,
        delay: idx * 0.085,
      });
      if (idx % 2 === 0) {
        this.playMarimbaNote(f, 0.055, 0.24, idx * 0.085);
      }
    });
    this.playWoodClick({ filterFreq: 1650, q: 1.6, duration: 0.2, volume: 0.14, delay: 0.1 });
    this.playWoodClick({ filterFreq: 2150, q: 1.8, duration: 0.18, volume: 0.12, delay: 0.42 });
  }

  playGameOver() {
    const notes = [329.63, 293.66, 261.63, 220];
    notes.forEach((f, i) => {
      this.playMarimbaNote(f, 0.075, 0.45, i * 0.19);
    });
  }
}
