class SoundEffects {
  private ctx: AudioContext | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playStep(stepIndex: number) {
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99];
    const freq = scale[stepIndex % scale.length];
    this.playTone(freq, 0.075, 'triangle', 0.06);
  }

  public playBacktrack() {
    this.playTone(330, 0.065, 'sine', 0.05);
  }

  public playBump() {
    this.playTone(170, 0.11, 'sawtooth', 0.045);
  }

  public playIncomplete() {
    this.playTone(392, 0.1, 'triangle', 0.06, 0);
    this.playTone(329.63, 0.16, 'triangle', 0.06, 0.09);
  }

  public playHint() {
    this.playTone(587.33, 0.09, 'sine', 0.06, 0);
    this.playTone(783.99, 0.13, 'sine', 0.06, 0.08);
  }

  public playClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.08, idx * 0.085);
    });
  }
}

export const soundFx = new SoundEffects();
