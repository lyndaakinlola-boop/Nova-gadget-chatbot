let hasUserInteracted = false;
let audioCtx: AudioContext | null = null;

if (typeof window !== 'undefined') {
  const markInteracted = () => {
    hasUserInteracted = true;
  };
  window.addEventListener('pointerdown', markInteracted, { once: true, passive: true });
  window.addEventListener('keydown', markInteracted, { once: true, passive: true });
}

/**
 * Plays a short, subtle two-note chime using the Web Audio API.
 * Respects browser autoplay restrictions by skipping until user interaction.
 */
export function playNotificationSound(enabled = true): void {
  if (!enabled || !hasUserInteracted || typeof window === 'undefined') return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number, peakGain: number) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);

      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    // Soft champagne-like two-note chime (C6 -> E6)
    playTone(1046.5, 0, 0.14, 0.045);
    playTone(1318.5, 0.09, 0.18, 0.04);
  } catch {
    // Ignore audio errors in restricted environments
  }
}
