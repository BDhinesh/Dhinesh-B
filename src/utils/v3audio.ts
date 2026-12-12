import { MusicTrack } from '../types/v3';

class V3AudioEngine {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private step = 0;
  private muted = false;
  private currentTrackId: string | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) {
      this.stop();
    }
  }

  public isMuted() {
    return this.muted;
  }

  public getActiveTrackId() {
    return this.currentTrackId;
  }

  public playTone(
    freq: number,
    duration = 0.6,
    wave: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playBlowWhoosh() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const dur = 0.28;
      const sampleRate = ctx.sampleRate;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * dur), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + dur);
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // fallback silently
    }
  }

  public playCandleBlow(remaining: number) {
    this.playBlowWhoosh();
    const scale = [523.25, 587.33, 659.25, 783.99, 880];
    const freq = scale[Math.max(0, Math.min(4, 4 - remaining))];
    this.playTone(freq, 0.32, 'sine', 0.08, 0.05);
    if (remaining === 0) {
      this.playCelebration();
    }
  }

  public playCakeCut() {
    this.playTone(392.0, 0.35, 'triangle', 0.1, 0);
    this.playTone(523.25, 0.45, 'sine', 0.09, 0.1);
    this.playTone(659.25, 0.65, 'sine', 0.09, 0.22);
    this.playTone(783.99, 0.8, 'sine', 0.08, 0.35);
  }

  public playCelebration() {
    [261.63, 329.63, 392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
      this.playTone(f, 0.85, 'sine', 0.075, idx * 0.08);
    });
  }

  public playTrack(track: MusicTrack, customAudioDataUrl?: string) {
    this.stop();
    if (this.muted) return;

    if (customAudioDataUrl) {
      const audio = new Audio(customAudioDataUrl);
      audio.loop = true;
      audio.volume = 0.45;
      void audio.play().catch(() => {
        // Fallback silently if browser blocks autoplay before gesture
      });
      this.audioEl = audio;
      this.currentTrackId = 'custom-audio';
      return;
    }

    let notes: number[] = [392.0, 493.88, 587.33, 493.88];
    try {
      const parsed = JSON.parse(track.notes_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        notes = parsed.map((n) => Number(n) || 440);
      }
    } catch {
      // keep default
    }

    const wave: OscillatorType = track.synth_preset === 'triangle' ? 'triangle' : 'sine';
    const tempo = Math.min(900, Math.max(200, track.tempo_ms || 420));
    this.step = 0;
    this.currentTrackId = track.id;

    const tick = () => {
      if (this.muted) return;
      const freq = notes[this.step % notes.length];
      this.playTone(freq, 0.85, wave, 0.055, 0);
      this.step += 1;
    };

    tick();
    this.timer = window.setInterval(tick, tempo);
  }

  public stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    this.currentTrackId = null;
  }
}

export const v3Audio = new V3AudioEngine();
