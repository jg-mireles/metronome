import { ClickRole, ClickSoundPack } from './soundPack';
import { DefaultClickPack } from '../packs/defaultClickPack';

export type Subdivision = 1 | 2 | 3 | 4;

export interface MetronomeConfig {
  bpm: number;
  beatsPerBar: number;
  subdivision: Subdivision;
  probability: number;
  sexyClaveMode: boolean;
}

const SON_CLAVE_EIGHTH_SLOTS = new Set([0, 3, 6, 10, 12]);

export class MetronomeEngine {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private isPlaying = false;
  public clickPack: ClickSoundPack = DefaultClickPack;

  public config: MetronomeConfig = {
    bpm: 120,
    beatsPerBar: 4,
    subdivision: 1,
    probability: 100,
    sexyClaveMode: false,
  };

  public onVisualStep?: (info: {
    beat: number;
    sub: number;
    played: boolean;
    claveSlot: number;
    isClaveHit: boolean;
  }) => void;

  public getContext(): AudioContext {
    if (!this.ctx) this.ctx = new AudioContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  public start() {
    if (this.isPlaying) return;
    const ctx = this.getContext();
    this.isPlaying = true;
    this.currentStep = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private getEffectiveSubdivision(): Subdivision {
    if (this.config.sexyClaveMode && this.config.subdivision < 2) {
      return 2;
    }
    return this.config.subdivision;
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.advanceStep();
    }
    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  private scheduleStep(step: number, time: number) {
    const effSub = this.getEffectiveSubdivision();
    const sub = step % effSub;
    const beat = Math.floor(step / effSub) % this.config.beatsPerBar;
    const isDownbeat = beat === 0 && sub === 0;

    const eighthsPerStep = 2 / effSub;
    const exactEighth = step * eighthsPerStep;
    const isEighthBoundary = Number.isInteger(exactEighth);
    const claveSlot = isEighthBoundary ? exactEighth % 16 : -1;
    const isClaveHit = isEighthBoundary && SON_CLAVE_EIGHTH_SLOTS.has(claveSlot);

    let shouldTrigger = false;
    let role: ClickRole = 'subdivision';

    if (this.config.sexyClaveMode && [2, 4, 8].includes(this.config.beatsPerBar)) {
      if (isClaveHit) {
        shouldTrigger = Math.random() * 100 < this.config.probability;
        role = 'clave';
      }
    } else {
      shouldTrigger = Math.random() * 100 < this.config.probability;
      role = isDownbeat ? 'downbeat' : sub === 0 ? 'beat' : 'subdivision';
    }

    if (shouldTrigger && this.ctx) {
      this.clickPack.triggerClick(this.ctx, this.ctx.destination, time, role);
    }

    const delayMs = Math.max(0, (time - this.ctx!.currentTime) * 1000);
    window.setTimeout(() => {
      this.onVisualStep?.({
        beat,
        sub,
        played: shouldTrigger,
        claveSlot,
        isClaveHit,
      });
    }, delayMs);
  }

  private advanceStep() {
    const effSub = this.getEffectiveSubdivision();
    const clampedBpm = Math.min(300, Math.max(1, this.config.bpm));
    const secondsPerBeat = 60.0 / clampedBpm;
    this.nextNoteTime += secondsPerBeat / effSub;
    this.currentStep++;
  }
}
