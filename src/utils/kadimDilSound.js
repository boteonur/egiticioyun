let audioCtx = null;

function tone(freq, duration = 0.15, type = 'sine', volume = 0.18, delay = 0, freqEnd) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioCtx = audioCtx || new AudioCtx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const startAt = audioCtx.currentTime + delay;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    if (freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, startAt + duration);
    }

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  } catch {
    // Audio playback can be blocked before user gesture
  }
}

const SFX = {
  tab: () => tone(300, 0.18, 'triangle', 0.15, 0, 700),
  open: () => tone(200, 0.25, 'sine', 0.12, 0, 500),
  num: () => {
    tone(660, 0.1, 'sine', 0.2);
    tone(990, 0.12, 'sine', 0.15, 0.06);
  },
  start: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.18, i * 0.09)),
  ok: () => {
    tone(784, 0.14, 'triangle', 0.22);
    tone(1175, 0.28, 'triangle', 0.22, 0.1);
  },
  bad: () => tone(220, 0.35, 'sawtooth', 0.14, 0, 110),
  pass: () => tone(500, 0.2, 'square', 0.07, 0, 300),
  hint: () => {
    tone(660, 0.11, 'sine', 0.14);
    tone(988, 0.18, 'triangle', 0.16, 0.07);
  },
  tick: () => tone(1000, 0.05, 'square', 0.06),
  end: () =>
    [523, 659, 784, 659, 784, 1047].forEach((f, i) =>
      tone(f, 0.25, 'triangle', 0.2, i * 0.13)
    ),
};

export function playSfx(name, muted = false) {
  if (muted) return;
  const fn = SFX[name];
  if (fn) fn();
}
