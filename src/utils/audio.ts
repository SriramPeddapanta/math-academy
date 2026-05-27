/**
 * Web Audio-based synthesizer for playful sound effects.
 * Safe to run globally in browser environments.
 */

let isSoundEnabled = true;

export function toggleSound(): boolean {
  isSoundEnabled = !isSoundEnabled;
  return isSoundEnabled;
}

export function getSoundStatus(): boolean {
  return isSoundEnabled;
}

function createAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  return AudioCtx ? new AudioCtx() : null;
}

export function playSelect() {
  if (!isSoundEnabled) return;
  const ctx = createAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.08);

  gain.gain.setValueAtTime(0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

  osc.start();
  osc.stop(ctx.currentTime + 0.08);
}

export function playBubblePop() {
  if (!isSoundEnabled) return;
  const ctx = createAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(400, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.06);

  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);

  osc.start();
  osc.stop(ctx.currentTime + 0.06);
}

export function playCoin() {
  if (!isSoundEnabled) return;
  const ctx = createAudioContext();
  if (!ctx) return;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.type = 'sine';
  osc2.type = 'sine';

  // Two harmonic frequencies for classic 8-bit coin sound
  osc1.frequency.setValueAtTime(987.77, ctx.currentTime); // B5
  osc1.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.08); // E6

  osc2.frequency.setValueAtTime(1318.51, ctx.currentTime);
  osc2.frequency.setValueAtTime(1567.98, ctx.currentTime + 0.08); // G6

  gain.gain.setValueAtTime(0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

  osc1.start();
  osc2.start();
  osc1.stop(ctx.currentTime + 0.35);
  osc2.stop(ctx.currentTime + 0.35);
}

export function playCorrect() {
  if (!isSoundEnabled) return;
  const ctx = createAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
  osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
  osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
  osc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.3); // C6

  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);

  osc.start();
  osc.stop(ctx.currentTime + 0.45);
}

export function playIncorrect() {
  if (!isSoundEnabled) return;
  const ctx = createAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, ctx.currentTime); // A3
  osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.25); // A2

  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.28);

  osc.start();
  osc.stop(ctx.currentTime + 0.28);
}

export function playLevelUp() {
  if (!isSoundEnabled) return;
  const ctx = createAudioContext();
  if (!ctx) return;

  // Let's build a quick joyful melody
  const melody = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50]; // C5 to C6 scale
  const noteDuration = 0.08;

  melody.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * noteDuration);

    gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * noteDuration);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (idx + 1.2) * noteDuration);

    osc.start(ctx.currentTime + idx * noteDuration);
    osc.stop(ctx.currentTime + (idx + 1.5) * noteDuration);
  });
}
