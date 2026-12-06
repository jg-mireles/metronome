export type ClickRole = 'downbeat' | 'beat' | 'subdivision' | 'clave';

export interface ClickSoundPack {
  id: string;
  label: string;
  load?: (ctx: AudioContext) => Promise<void>;
  triggerClick: (
    ctx: AudioContext,
    destination: AudioNode,
    time: number,
    role: ClickRole
  ) => void;
}

export interface ActiveDroneVoice {
  setFrequency: (freq: number) => void;
  stop: () => void;
}

export interface DroneVoicePack {
  id: string;
  label: string;
  load?: (ctx: AudioContext) => Promise<void>;
  createVoice: (
    ctx: AudioContext,
    destination: AudioNode,
    freq: number
  ) => ActiveDroneVoice;
}
