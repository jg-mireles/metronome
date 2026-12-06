import { ActiveDroneVoice, DroneVoicePack } from './soundPack';
import { TonewheelOrganPack } from '../packs/synthDronePacks';

interface VoiceSlot {
  midi: number;
  root: ActiveDroneVoice;
  fifth?: ActiveDroneVoice;
}

export class PolyDroneSynth {
  private ctx: AudioContext;
  private masterGain: GainNode;
  private voices = new Map<number, VoiceSlot>();
  private pack: DroneVoicePack = TonewheelOrganPack;

  public a4 = 440;
  public volume = 0.45;
  public muted = false;
  public addFifth = false;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, ctx.currentTime);
    this.masterGain.connect(ctx.destination);
  }

  public midiToFreq(midi: number): number {
    return this.a4 * Math.pow(2, (midi - 69) / 12);
  }

  public getActiveMidis(): number[] {
    return Array.from(this.voices.keys()).sort((a, b) => a - b);
  }

  public toggleNote(midi: number): number[] {
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.voices.has(midi)) {
      const slot = this.voices.get(midi)!;
      slot.root.stop();
      slot.fifth?.stop();
      this.voices.delete(midi);
    } else {
      this.spawnSlot(midi);
    }
    this.rebalanceGain();
    return this.getActiveMidis();
  }

  private spawnSlot(midi: number) {
    const freq = this.midiToFreq(midi);
    const root = this.pack.createVoice(this.ctx, this.masterGain, freq);
    const fifth = this.addFifth
      ? this.pack.createVoice(this.ctx, this.masterGain, freq * 1.4983)
      : undefined;
    this.voices.set(midi, { midi, root, fifth });
  }

  public setPack(pack: DroneVoicePack) {
    this.pack = pack;
    const currentMidis = this.getActiveMidis();
    this.clearAll();
    currentMidis.forEach((m) => this.spawnSlot(m));
    this.rebalanceGain();
  }

  public setA4(newA4: number) {
    this.a4 = Math.min(460, Math.max(400, newA4));
    this.voices.forEach((slot) => {
      const freq = this.midiToFreq(slot.midi);
      slot.root.setFrequency(freq);
      slot.fifth?.setFrequency(freq * 1.4983);
    });
  }

  public setAddFifth(enabled: boolean) {
    if (this.addFifth === enabled) return;
    this.addFifth = enabled;
    const currentMidis = this.getActiveMidis();
    this.clearAll();
    currentMidis.forEach((m) => this.spawnSlot(m));
    this.rebalanceGain();
  }

  public setVolume(vol: number) {
    this.volume = vol;
    this.rebalanceGain();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.rebalanceGain();
  }

  public clearAll(): number[] {
    this.voices.forEach((slot) => {
      slot.root.stop();
      slot.fifth?.stop();
    });
    this.voices.clear();
    return [];
  }

  private rebalanceGain() {
    if (this.muted || this.voices.size === 0) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.03);
      return;
    }
    const fifthFactor = this.addFifth ? 0.78 : 1;
    const scaled = (this.volume * fifthFactor) / Math.sqrt(this.voices.size);
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(scaled, this.ctx.currentTime, 0.03);
  }
}
