// Synthesised WebAudio sounds only — no audio files, no network.
// Every sound is guarded: nothing plays before the player has clicked,
// so the game also loads silently for screenshots.

let audioContext = null;

function ensureAudio() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch (err) {
    audioContext = null;
  }
  return audioContext;
}

function playTone(freq, seconds, type, volume, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
  gain.gain.setValueAtTime(volume || 0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

function playNoise(seconds, volume, filterFreq) {
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 900;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume || 0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

function kickSound(power) {
  playNoise(0.09, 0.25 + power * 0.2, 300);
  playTone(140, 0.12, 'sine', 0.25, 55);
}

function passSound() {
  playNoise(0.06, 0.16, 700);
  playTone(220, 0.08, 'triangle', 0.1, 160);
}

function bounceSound() {
  playNoise(0.04, 0.1, 500);
}

function clickSound() {
  playTone(660, 0.07, 'square', 0.08, 520);
}

function whistleSound(times) {
  const ctx = ensureAudio();
  if (!ctx) return;
  for (let i = 0; i < (times || 1); i++) {
    setTimeout(() => playTone(2350, 0.35, 'square', 0.06), i * 420);
  }
}

function goalCheerSound() {
  playNoise(1.6, 0.3, 1100);
  playTone(523, 0.5, 'triangle', 0.08, 784);
  setTimeout(() => playTone(659, 0.5, 'triangle', 0.08, 880), 180);
}

function fullTimeSound() {
  whistleSound(3);
}
