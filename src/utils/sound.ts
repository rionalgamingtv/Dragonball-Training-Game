export interface VolumeSettings {
  ambient: number; // 0..1
  trainingEffects: number; // 0..1
  transformations: number; // 0..1
}

export const DEFAULT_VOLUME_SETTINGS: VolumeSettings = {
  ambient: 0.35,
  trainingEffects: 0.75,
  transformations: 0.85,
};

const AUDIO_STORAGE_KEY = 'saiyan_ascent_audio_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private ambientOscLow: OscillatorNode | null = null;
  private ambientOscMid: OscillatorNode | null = null;
  private ambientActive = false;

  public enabled = true;
  public volumes: VolumeSettings = { ...DEFAULT_VOLUME_SETTINGS };

  constructor() {
    this.loadSettings();
  }

  private loadSettings() {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<VolumeSettings & { enabled: boolean }>;
      if (typeof parsed.enabled === 'boolean') {
        this.enabled = parsed.enabled;
      }
      this.volumes = {
        ambient:
          typeof parsed.ambient === 'number'
            ? Math.max(0, Math.min(1, parsed.ambient))
            : DEFAULT_VOLUME_SETTINGS.ambient,
        trainingEffects:
          typeof parsed.trainingEffects === 'number'
            ? Math.max(0, Math.min(1, parsed.trainingEffects))
            : DEFAULT_VOLUME_SETTINGS.trainingEffects,
        transformations:
          typeof parsed.transformations === 'number'
            ? Math.max(0, Math.min(1, parsed.transformations))
            : DEFAULT_VOLUME_SETTINGS.transformations,
      };
    } catch {
      // Ignore storage errors
    }
  }

  private saveSettings() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(
        AUDIO_STORAGE_KEY,
        JSON.stringify({
          enabled: this.enabled,
          ...this.volumes,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && this.ambientActive && this.volumes.ambient > 0.005) {
      this.ensureAmbientNodes(this.ctx);
    }
    return this.ctx;
  }

  private ensureAmbientNodes(ctx: AudioContext) {
    if (this.ambientGain && this.ambientOscLow && this.ambientOscMid) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(190, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);

    const oscLow = ctx.createOscillator();
    oscLow.type = 'sine';
    oscLow.frequency.setValueAtTime(55, ctx.currentTime);

    const oscMid = ctx.createOscillator();
    oscMid.type = 'triangle';
    oscMid.frequency.setValueAtTime(110, ctx.currentTime);

    const oscMidSubGain = ctx.createGain();
    oscMidSubGain.gain.setValueAtTime(0.25, ctx.currentTime);

    oscLow.connect(filter);
    oscMid.connect(oscMidSubGain);
    oscMidSubGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    oscLow.start();
    oscMid.start();

    this.ambientGain = gain;
    this.ambientOscLow = oscLow;
    this.ambientOscMid = oscMid;

    this.syncAmbientGain();
  }

  private syncAmbientGain(previewActive = false) {
    if (!this.ctx || !this.ambientGain) return;
    const shouldPlay =
      this.enabled && (this.ambientActive || previewActive) && this.volumes.ambient > 0.005;
    const targetGain = shouldPlay ? this.volumes.ambient * 0.045 : 0.0001;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(targetGain, now, 0.08);
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.saveSettings();
    this.syncAmbientGain();
  }

  setVolumes(next: VolumeSettings, previewAmbient = false) {
    this.volumes = {
      ambient: Math.max(0, Math.min(1, next.ambient)),
      trainingEffects: Math.max(0, Math.min(1, next.trainingEffects)),
      transformations: Math.max(0, Math.min(1, next.transformations)),
    };
    this.saveSettings();
    if (this.enabled && (this.ambientActive || previewAmbient) && this.volumes.ambient > 0.005) {
      const ctx = this.getContext();
      if (ctx) {
        this.ensureAmbientNodes(ctx);
      }
    }
    this.syncAmbientGain(previewAmbient);
  }

  setAmbientActive(active: boolean) {
    this.ambientActive = active;
    if (active && this.enabled && this.volumes.ambient > 0.005 && this.ctx) {
      this.ensureAmbientNodes(this.ctx);
    }
    this.syncAmbientGain();
  }

  getVolumes(): VolumeSettings {
    return { ...this.volumes };
  }

  playClick() {
    const vol = this.volumes.trainingEffects;
    if (vol <= 0.005) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.06 * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }

  playStrike(isCrit = false) {
    const vol = this.volumes.trainingEffects;
    if (vol <= 0.005) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isCrit ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(isCrit ? 240 : 160, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + (isCrit ? 0.16 : 0.1));
    gain.gain.setValueAtTime((isCrit ? 0.16 : 0.1) * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isCrit ? 0.17 : 0.11));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playKiBlast() {
    const vol = this.volumes.trainingEffects;
    if (vol <= 0.005) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.36);
    gain.gain.setValueAtTime(0.12 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.37);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  playTransform() {
    const vol = this.volumes.transformations;
    if (vol <= 0.005) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [220, 330, 440, 660, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      const start = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, start + 0.35);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09 * vol, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }

  playVictory() {
    const vol = this.volumes.trainingEffects;
    if (vol <= 0.005) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.1 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  playDefeat() {
    const vol = this.volumes.trainingEffects;
    if (vol <= 0.005) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.45);
    gain.gain.setValueAtTime(0.1 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }
}

export const soundEngine = new SoundEngine();
