import { ClickRole, ClickSoundPack } from './soundPack';
import { DefaultClickPack } from '../packs/defaultClickPack';

export type Subdivision = 1 | 2 | 3 | 4;

export interface ClavePatternDef {
  id: string;
  label: string;
  slots: number[];
  boxLabels: string[];
}

export const CLAVE_PATTERNS: Record<string, ClavePatternDef> = {
  '3-2-son': {
    id: '3-2-son',
    label: '3-2 Son',
    slots: [0, 3, 6, 10, 12],
    boxLabels: ['3·1', '3·2', '3·3', '2·1', '2·2'],
  },
  '2-3-son': {
    id: '2-3-son',
    label: '2-3 Son',
    slots: [2, 4, 8, 11, 14],
    boxLabels: ['2·1', '2·2', '3·1', '3·2', '3·3'],
  },
  '3-2-rumba': {
    id: '3-2-rumba',
    label: '3-2 Rumba',
    slots: [0, 3, 7, 10, 12],
    boxLabels: ['3·1', '3·2', '3·3', '2·1', '2·2'],
  },
  '2-3-rumba': {
    id: '2-3-rumba',
    label: '2-3 Rumba',
    slots: [2, 4, 8, 11, 15],
    boxLabels: ['2·1', '2·2', '3·1', '3·2', '3·3'],
  },
  '3-2-bossa': {
    id: '3-2-bossa',
    label: '3-2 Bossa',
    slots: [0, 3, 6, 10, 13],
    boxLabels: ['3·1', '3·2', '3·3', '2·1', '2·2'],
  },
  '2-3-bossa': {
    id: '2-3-bossa',
    label: '2-3 Bossa',
    slots: [2, 5, 8, 11, 14],
    boxLabels: ['2·1', '2·2', '3·1', '3·2', '3·3'],
  },
};

export interface MetronomeConfig {
  bpm: number;
  beatsPerBar: number;
  beatUnit: number;
  subdivision: Subdivision;
  probability: number;
  sexyClaveMode: boolean;
  clavePatternId: string;
}

export class MetronomeEngine {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private isPlaying = false;
  public clickPack: ClickSoundPack = DefaultClickPack;

  public config: MetronomeConfig = {
    bpm: 120,
    beatsPerBar: 4,
    beatUnit: 4,
    subdivision: 1,
    probability: 100,
    sexyClaveMode: false,
    clavePatternId: '3-2-son',
  };

  public onVisualStep?: (info: {
    beat: number;
    sub: number;
    played: boolean;
    claveSlot: number;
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
    this.nextStepTime = ctx.currentTime + 0.05;
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;
    const lookahead = this.ctx.currentTime + 0.1;

    while (this.nextStepTime < lookahead) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      this.advanceStep();
    }

    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  private scheduleStep(step: number, time: number) {
    if (!this.ctx) return;

    if (this.config.sexyClaveMode) {
      // Run on an eighth-note base grid (2x) even when UI is set to 1x so clave syncopations always land
      const effSub = this.config.subdivision === 1 ? 2 : this.config.subdivision;
      const playBackgroundSub = this.config.subdivision > 1;
      const pattern = CLAVE_PATTERNS[this.config.clavePatternId] ?? CLAVE_PATTERNS['3-2-son'];

      // Map step cleanly into 16-eighth-note cycle without float drift
      const stepsPerTwoBars = 8 * effSub;
      const cycleStep = step % stepsPerTwoBars;
      const isExactEighth = (cycleStep * 2) % effSub === 0;
      const eighthSlot = isExactEighth ? ((cycleStep * 2) / effSub) % 16 : -1;
      const isClaveHit = eighthSlot >= 0 && pattern.slots.includes(eighthSlot);

      if (isClaveHit) {
        const shouldTrigger = Math.random() * 100 < this.config.probability;
        if (shouldTrigger) {
          this.clickPack.triggerClick(this.ctx, this.ctx.destination, time, 'clave');
        }
        const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
        window.setTimeout(() => {
          this.onVisualStep?.({
            beat: -1,
            sub: -1,
            played: shouldTrigger,
            claveSlot: eighthSlot,
          });
        }, delayMs);
      } else if (playBackgroundSub) {
        if (Math.random() * 100 < this.config.probability) {
          this.clickPack.triggerClick(this.ctx, this.ctx.destination, time, 'subdivision');
        }
      }
      return;
    }

    const effSub = this.config.subdivision;
    const sub = step % effSub;
    const beat = Math.floor(step / effSub) % this.config.beatsPerBar;
    const isDownbeat = beat === 0 && sub === 0;
    const shouldTrigger = Math.random() * 100 < this.config.probability;
    const role: ClickRole = isDownbeat ? 'downbeat' : sub === 0 ? 'beat' : 'subdivision';

    if (shouldTrigger) {
      this.clickPack.triggerClick(this.ctx, this.ctx.destination, time, role);
    }

    const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
    window.setTimeout(() => {
      this.onVisualStep?.({
        beat,
        sub,
        played: shouldTrigger,
        claveSlot: -1,
      });
    }, delayMs);
  }

  private advanceStep() {
    const clampedBpm = Math.min(300, Math.max(1, this.config.bpm));
    const secondsPerBeat = 60.0 / clampedBpm;
    const effSub =
      this.config.sexyClaveMode && this.config.subdivision === 1
        ? 2
        : this.config.subdivision;
    this.nextStepTime += secondsPerBeat / effSub;
    this.currentStep++;
  }
}
