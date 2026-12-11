// Procedural Web Audio API sound effects for tactile wooden chess pieces & blitz clock alerts.
// Uses a shared DynamicsCompressorNode and cached white-noise buffer so rapid multi-premoves
// stay crisp without clipping, and gracefully no-ops in headless/SSR/test environments.

const MAX_NOISE_SECONDS = 0.14;
let audioCtx = null;
let compressorNode = null;
let cachedNoiseBuffer = null;
let unlockRegistered = false;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
      compressorNode = audioCtx.createDynamicsCompressor();
      compressorNode.threshold.setValueAtTime(-16, audioCtx.currentTime);
      compressorNode.knee.setValueAtTime(14, audioCtx.currentTime);
      compressorNode.ratio.setValueAtTime(4, audioCtx.currentTime);
      compressorNode.attack.setValueAtTime(0.002, audioCtx.currentTime);
      compressorNode.release.setValueAtTime(0.09, audioCtx.currentTime);
      compressorNode.connect(audioCtx.destination);
    } catch {
      audioCtx = null;
      compressorNode = null;
      return null;
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getOutputNode(ctx) {
  return compressorNode || ctx.destination;
}

function getNoiseBuffer(ctx) {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  try {
    const length = Math.max(1, Math.floor(ctx.sampleRate * MAX_NOISE_SECONDS));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    cachedNoiseBuffer = buffer;
    return buffer;
  } catch {
    return null;
  }
}

function jitter(base, spread = 0.04) {
  return base * (1 - spread + Math.random() * (spread * 2));
}

export function unlockAudio() {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

function registerGlobalAudioUnlock() {
  if (unlockRegistered || typeof window === 'undefined' || typeof document === 'undefined') return;
  unlockRegistered = true;
  const onGesture = () => {
    unlockAudio();
  };
  try {
    document.addEventListener('pointerdown', onGesture, { passive: true, once: true });
    document.addEventListener('keydown', onGesture, { passive: true, once: true });
  } catch {
    // Ignore listener attachment errors in restricted environments
  }
}

registerGlobalAudioUnlock();

function playNoiseBurst({
  filterFreq = 950,
  q = 1.6,
  filterType = 'bandpass',
  duration = 0.028,
  gain = 0.14,
  delay = 0,
}) {
  const ctx = ensureContext();
  if (!ctx) return;
  const buf = getNoiseBuffer(ctx);
  if (!buf) return;
  try {
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(jitter(filterFreq, 0.04), now);
    filter.Q.setValueAtTime(q, now);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), now + 0.002);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(getOutputNode(ctx));

    src.start(now);
    src.stop(now + Math.min(MAX_NOISE_SECONDS, duration + 0.015));
  } catch {
    // Ignore audio errors prior to user gesture or in restricted sandboxes
  }
}

function playWoodKnock({
  startFreq = 250,
  endFreq = 95,
  duration = 0.055,
  type = 'triangle',
  gain = 0.18,
  delay = 0,
}) {
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(jitter(startFreq, 0.04), now);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, jitter(endFreq, 0.03)), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), now + 0.003);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + duration + 0.015);
  } catch {
    // Ignore audio errors
  }
}

export const soundFX = {
  playPickup(enabled = true) {
    if (!enabled) return;
    playNoiseBurst({ filterFreq: 1800, q: 2.2, filterType: 'bandpass', duration: 0.016, gain: 0.045 });
  },

  playMove(enabled = true) {
    if (!enabled) return;
    // Crisp solid-wood thock: felt/wood transient + warm cavity knock + deep table body
    playNoiseBurst({ filterFreq: 950, q: 1.5, filterType: 'bandpass', duration: 0.028, gain: 0.18 });
    playWoodKnock({ startFreq: 250, endFreq: 95, duration: 0.052, type: 'triangle', gain: 0.22 });
    playWoodKnock({ startFreq: 115, endFreq: 58, duration: 0.058, type: 'sine', gain: 0.14 });
  },

  playCapture(enabled = true) {
    if (!enabled) return;
    // Sharp piece-on-piece strike followed closely by heavy board landing
    playNoiseBurst({ filterFreq: 1750, q: 1.9, filterType: 'bandpass', duration: 0.025, gain: 0.24 });
    playWoodKnock({ startFreq: 380, endFreq: 185, duration: 0.03, type: 'triangle', gain: 0.14 });
    playNoiseBurst({ filterFreq: 880, q: 1.4, filterType: 'bandpass', duration: 0.03, gain: 0.2, delay: 0.016 });
    playWoodKnock({ startFreq: 300, endFreq: 82, duration: 0.06, type: 'triangle', gain: 0.25, delay: 0.016 });
    playWoodKnock({ startFreq: 145, endFreq: 58, duration: 0.065, type: 'sine', gain: 0.17, delay: 0.016 });
  },

  playCheck(enabled = true) {
    if (!enabled) return;
    playNoiseBurst({ filterFreq: 1120, q: 1.7, filterType: 'bandpass', duration: 0.026, gain: 0.18 });
    playWoodKnock({ startFreq: 270, endFreq: 105, duration: 0.052, type: 'triangle', gain: 0.2 });
    // Dual metallic-wood acoustic warning ping
    playWoodKnock({ startFreq: 740, endFreq: 710, duration: 0.15, type: 'sine', gain: 0.11, delay: 0.012 });
    playWoodKnock({ startFreq: 1110, endFreq: 1070, duration: 0.16, type: 'sine', gain: 0.08, delay: 0.016 });
  },

  playCastle(enabled = true) {
    if (!enabled) return;
    // King thock then rook thock ~75ms apart
    playNoiseBurst({ filterFreq: 900, q: 1.5, filterType: 'bandpass', duration: 0.026, gain: 0.16 });
    playWoodKnock({ startFreq: 235, endFreq: 92, duration: 0.048, type: 'triangle', gain: 0.2 });
    playNoiseBurst({ filterFreq: 1080, q: 1.6, filterType: 'bandpass', duration: 0.026, gain: 0.17, delay: 0.075 });
    playWoodKnock({ startFreq: 285, endFreq: 108, duration: 0.05, type: 'triangle', gain: 0.21, delay: 0.075 });
  },

  playPromote(enabled = true) {
    if (!enabled) return;
    playNoiseBurst({ filterFreq: 1050, q: 1.5, filterType: 'bandpass', duration: 0.028, gain: 0.17 });
    playWoodKnock({ startFreq: 260, endFreq: 100, duration: 0.05, type: 'triangle', gain: 0.2 });
    const notes = [523.25, 659.25, 783.99, 1046.5];
    for (let i = 0; i < notes.length; i++) {
      playWoodKnock({
        startFreq: notes[i],
        endFreq: notes[i] * 1.01,
        duration: 0.095,
        type: 'sine',
        gain: 0.09,
        delay: 0.015 + i * 0.036,
      });
    }
  },

  playPremove(enabled = true) {
    if (!enabled) return;
    // Distinct light, snappy muted click (never confused with a real wood landing)
    playNoiseBurst({ filterFreq: 2100, q: 1.4, filterType: 'highpass', duration: 0.015, gain: 0.085 });
    playWoodKnock({ startFreq: 460, endFreq: 310, duration: 0.024, type: 'triangle', gain: 0.09 });
  },

  playPremoveCancel(enabled = true) {
    if (!enabled) return;
    playWoodKnock({ startFreq: 185, endFreq: 115, duration: 0.045, type: 'sine', gain: 0.085 });
  },

  playLowTime(enabled = true) {
    if (!enabled) return;
    // Crisp mechanical blitz clock escapement tick
    playNoiseBurst({ filterFreq: 2600, q: 2.8, filterType: 'bandpass', duration: 0.016, gain: 0.08 });
    playWoodKnock({ startFreq: 880, endFreq: 840, duration: 0.032, type: 'sine', gain: 0.065 });
  },

  playCorrect(enabled = true) {
    if (!enabled) return;
    playWoodKnock({ startFreq: 523.25, endFreq: 528, duration: 0.09, type: 'sine', gain: 0.11 });
    playWoodKnock({ startFreq: 659.25, endFreq: 664, duration: 0.13, type: 'sine', gain: 0.12, delay: 0.07 });
  },

  playError(enabled = true) {
    if (!enabled) return;
    playNoiseBurst({ filterFreq: 620, q: 1.2, filterType: 'lowpass', duration: 0.04, gain: 0.08 });
    playWoodKnock({ startFreq: 195, endFreq: 130, duration: 0.13, type: 'sawtooth', gain: 0.09 });
  },

  playVictory(enabled = true) {
    if (!enabled) return;
    playWoodKnock({ startFreq: 523.25, endFreq: 525, duration: 0.11, type: 'sine', gain: 0.11 });
    playWoodKnock({ startFreq: 659.25, endFreq: 662, duration: 0.11, type: 'sine', gain: 0.11, delay: 0.085 });
    playWoodKnock({ startFreq: 783.99, endFreq: 788, duration: 0.24, type: 'sine', gain: 0.13, delay: 0.17 });
  },

  playDefeat(enabled = true) {
    if (!enabled) return;
    playWoodKnock({ startFreq: 280, endFreq: 240, duration: 0.12, type: 'triangle', gain: 0.12 });
    playWoodKnock({ startFreq: 210, endFreq: 155, duration: 0.22, type: 'sine', gain: 0.11, delay: 0.1 });
  },
};

export function playSoundForMove(moveObj, inCheck, enabled = true) {
  if (!enabled || !moveObj) return;
  if (moveObj.promotion) {
    soundFX.playPromote(true);
    if (inCheck) {
      playWoodKnock({ startFreq: 980, endFreq: 940, duration: 0.12, type: 'sine', gain: 0.07, delay: 0.04 });
    }
  } else if (inCheck) {
    soundFX.playCheck(true);
  } else if (moveObj.flags && (moveObj.flags.includes('k') || moveObj.flags.includes('q'))) {
    soundFX.playCastle(true);
  } else if (moveObj.captured || (moveObj.flags && moveObj.flags.includes('e'))) {
    soundFX.playCapture(true);
  } else {
    soundFX.playMove(true);
  }
}
