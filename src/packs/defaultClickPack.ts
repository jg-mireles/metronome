import { ClickRole, ClickSoundPack } from '../audio/soundPack';

export const DefaultClickPack: ClickSoundPack = {
  id: 'default',
  label: 'Studio Wood',
  triggerClick(ctx: AudioContext, destination: AudioNode, time: number, role: ClickRole) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (role === 'clave') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2650, time);
      osc.frequency.exponentialRampToValueAtTime(1750, time + 0.025);
      gain.gain.setValueAtTime(0.55, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    } else {
      osc.type = 'triangle';
      const freqMap: Record<Exclude<ClickRole, 'clave'>, number> = {
        downbeat: 1320,
        beat: 880,
        subdivision: 660,
      };
      const volMap: Record<Exclude<ClickRole, 'clave'>, number> = {
        downbeat: 0.5,
        beat: 0.34,
        subdivision: 0.16,
      };
      osc.frequency.setValueAtTime(freqMap[role], time);
      gain.gain.setValueAtTime(volMap[role], time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
    }

    osc.connect(gain);
    gain.connect(destination);

    osc.start(time);
    osc.stop(time + 0.05);
  },
};

export const CLICK_PACKS: Record<string, ClickSoundPack> = {
  default: DefaultClickPack,
};
