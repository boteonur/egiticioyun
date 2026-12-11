let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function oscTone(freq, dur = 0.18, type = 'sine', vol = 0.16, delay = 0, endFreq = null) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  } catch {
    // Ignore audio context errors
  }
}

export function playKutleSfx(type, muted = false, mass = 3) {
  if (muted) return;
  switch (type) {
    case 'magicOpen':
      [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        oscTone(f, 0.22, 'triangle', 0.13, i * 0.065)
      );
      break;
    case 'correct':
      oscTone(659.25, 0.13, 'triangle', 0.18, 0);
      oscTone(987.77, 0.26, 'triangle', 0.2, 0.09);
      break;
    case 'wrong':
      oscTone(240, 0.3, 'sawtooth', 0.12, 0, 120);
      break;
    case 'roll':
      oscTone(180, 0.45, 'sine', 0.1, 0, 320);
      break;
    case 'land': {
      // Ağır toplar daha tok bir metal sesi çıkarır
      const base = Math.max(95, 230 - mass * 12);
      oscTone(base, 0.28, 'triangle', 0.24, 0, base * 0.55);
      oscTone(base * 2.7, 0.14, 'sine', 0.12, 0.01);
      break;
    }
    case 'out':
      oscTone(340, 0.32, 'sine', 0.11, 0, 110);
      break;
    case 'win':
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        oscTone(f, 0.24, 'triangle', 0.18, i * 0.1)
      );
      break;
    case 'lose':
      [392, 349.23, 311.13, 261.63].forEach((f, i) =>
        oscTone(f, 0.26, 'sawtooth', 0.11, i * 0.12)
      );
      break;
    default:
      oscTone(520, 0.08, 'sine', 0.1);
  }
}
