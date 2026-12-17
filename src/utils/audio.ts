// Audio Manager - 音频管理器 (Web Audio API 合成)

let audioCtx: AudioContext | null = null;
let bgMusicPlaying = false;
let bgMusicTimer: ReturnType<typeof setInterval> | null = null;

function getAudioCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// 噪声脉冲（爆炸 / 爆竹）
function noiseBurst(
  ctx: AudioContext,
  delay: number,
  duration: number,
  options: { type?: BiquadFilterType; freq?: number; peak?: number } = {}
) {
  const { type = 'highpass', freq = 2000, peak = 0.1 } = options;
  const start = ctx.currentTime + delay;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.08));
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
  source.stop(start + duration);
}

// 单音（发射哨声 / 旋律）
function tone(
  ctx: AudioContext,
  start: number,
  duration: number,
  from: number,
  to: number,
  peak: number,
  type: OscillatorType = 'sine'
) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, start + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export function playExplosionSound() {
  try {
    noiseBurst(getAudioCtx(), 0, 0.3, { type: 'bandpass', freq: 800 + Math.random() * 600, peak: 0.15 });
  } catch {
    // 音频失败静默处理
  }
}

export function playLaunchSound() {
  try {
    tone(getAudioCtx(), getAudioCtx().currentTime, 0.5, 300, 1200, 0.06);
  } catch {
    // Silent fail
  }
}

export function playFirecrackerSound() {
  try {
    const ctx = getAudioCtx();
    for (let i = 0; i < 6; i++) noiseBurst(ctx, i * 0.08 + Math.random() * 0.04, 0.06, { peak: 0.1 });
  } catch {
    // Silent fail
  }
}

// 中国风五声音阶背景音乐
const PENTATONIC = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];

function playMelodyBar() {
  try {
    const ctx = getAudioCtx();
    const beat = 60 / 72;
    const pattern = [0, 2, 4, 3, 2, 4, 5, 4, 3, 2, 0, 1, 2, 4, 3, 2];
    const lasts = [1, 0.5, 0.5, 1, 1, 0.5, 0.5, 1, 1, 0.5, 0.5, 1, 0.5, 0.5, 1, 1];

    let time = ctx.currentTime;
    for (let i = 0; i < pattern.length; i++) {
      const duration = lasts[i] * beat;
      tone(ctx, time, duration * 0.9, PENTATONIC[pattern[i]], PENTATONIC[pattern[i]], 0.04);
      tone(ctx, time, duration * 0.9, PENTATONIC[pattern[i]] * 2, PENTATONIC[pattern[i]] * 2, 0.015, 'triangle');
      time += duration;
    }
  } catch {
    // Silent fail
  }
}

export function startBackgroundMusic() {
  if (bgMusicPlaying) return;
  bgMusicPlaying = true;
  playMelodyBar();
  bgMusicTimer = setInterval(() => bgMusicPlaying && playMelodyBar(), (60 / 72) * 12 * 1000);
}

export function stopBackgroundMusic() {
  bgMusicPlaying = false;
  if (bgMusicTimer) {
    clearInterval(bgMusicTimer);
    bgMusicTimer = null;
  }
}

export function toggleBackgroundMusic(): boolean {
  bgMusicPlaying ? stopBackgroundMusic() : startBackgroundMusic();
  return bgMusicPlaying;
}

export function initAudio() {
  getAudioCtx();
}
