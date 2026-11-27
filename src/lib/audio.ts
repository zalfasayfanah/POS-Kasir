/**
/**
 * Audio Synthesizer untuk Sistem POS Cafe (Web Audio API)
 * Menghasilkan nada jernih tanpa memerlukan file audio eksternal (.mp3/.wav)
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioContextClass();
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }

  return sharedAudioCtx;
}

// Auto-unlock AudioContext saat user berinteraksi pertama kali dengan halaman
if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  };
  window.addEventListener('click', unlockAudio, { once: true, passive: true });
  window.addEventListener('touchstart', unlockAudio, { once: true, passive: true });
  window.addEventListener('keydown', unlockAudio, { once: true, passive: true });
}

/**
 * 1. NADA LONCENG PESANAN MASUK (Menunggu Bayar Tunai di Kasir)
 * Menghasilkan suara ganda bel meja cafe yang tajam & khas: 'Ting!... Ting!'
 */
export function playPendingTableOrderSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // Ting Pertama: Nada C6 (1046.5 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(1046.5, now);
    gain1.gain.setValueAtTime(0.45, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    // Ting Kedua: Nada E6 (1318.5 Hz) dengan delay 160ms (lebih nyaring)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1318.5, now + 0.16);
    gain2.gain.setValueAtTime(0.5, now + 0.16);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.16);
    osc2.stop(now + 0.7);
  } catch (err) {
    console.warn('AudioContext playback error (pending order):', err);
  }
}

/**
 * 2. NADA PEMBAYARAN LUNAS (Transaksi Selesai & Disahkan)
 * Menghasilkan arpeggio ceria 3-akord kasir: 'Do-Mi-Sol-HighDo' (Ding-Dong-Chime Lunas!)
 */
export function playOrderSuccessSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, time: 0.0, dur: 0.3, gain: 0.3 },   // C5
      { freq: 659.25, time: 0.12, dur: 0.3, gain: 0.35 }, // E5
      { freq: 783.99, time: 0.24, dur: 0.35, gain: 0.4 }, // G5
      { freq: 1046.5, time: 0.36, dur: 0.85, gain: 0.45 } // C6 (berdenting panjang)
    ];

    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.time);
      gain.gain.setValueAtTime(n.gain, now + n.time);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.time);
      osc.stop(now + n.time + n.dur);
    });
  } catch (err) {
    console.warn('AudioContext playback error (success order):', err);
  }
}

/**
 * Alias backward-compatible untuk nada lunas / umum
 */
export function playChimeSound() {
  playOrderSuccessSound();
}
