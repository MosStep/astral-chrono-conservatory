/**
 * Procedural Web Audio API glass-chime & alchemy sound synthesizer.
 * Requires zero external audio files and degrades gracefully when muted or unsupported.
 */

let audioCtx: AudioContext | null = null;
let isMuted = false;

function getCtx(): AudioContext | null {
  if (isMuted || typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSfxMuted(muted: boolean): void {
  isMuted = muted;
}

export function getSfxMuted(): boolean {
  return isMuted;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = "sine",
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

export function playGlassTap(): void {
  // Subtle pentatonic glass droplet chime
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
  const note = notes[Math.floor(Math.random() * notes.length)];
  playTone(note, 0.22, "sine", 0.055);
  playTone(note * 2, 0.14, "triangle", 0.02, 0.02);
}

export function playUpgradeChime(): void {
  playTone(440, 0.16, "triangle", 0.06, 0);
  playTone(554.37, 0.22, "sine", 0.06, 0.06);
}

export function playAlchemyBubble(): void {
  playTone(329.63, 0.14, "sine", 0.06, 0);
  playTone(440, 0.16, "sine", 0.05, 0.05);
  playTone(659.25, 0.26, "triangle", 0.05, 0.11);
}

export function playHatchFanfare(): void {
  playTone(523.25, 0.25, "sine", 0.06, 0);
  playTone(659.25, 0.25, "sine", 0.06, 0.08);
  playTone(783.99, 0.35, "triangle", 0.06, 0.16);
  playTone(1046.5, 0.45, "sine", 0.05, 0.24);
}
