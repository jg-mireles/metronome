import { ActiveDroneVoice, DroneVoicePack } from '../audio/soundPack';

export const TonewheelOrganPack: DroneVoicePack = {
  id: 'organ',
  label: 'Tonewheel Organ',
  createVoice(ctx, destination, freq): ActiveDroneVoice {
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    voiceGain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.06);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 3.8;
    lfoGain.gain.value = 2.2;
    lfo.connect(lfoGain);

    const harmonics = [
      { mult: 0.5, amp: 0.45 },
      { mult: 1.0, amp: 0.65 },
      { mult: 1.5, amp: 0.25 },
      { mult: 2.0, amp: 0.2 },
    ];

    const oscs = harmonics.map(({ mult, amp }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      g.gain.value = amp;
      lfoGain.connect(osc.detune);
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return { osc, mult };
    });

    lfo.start();
    filter.connect(voiceGain);
    voiceGain.connect(destination);

    return {
      setFrequency(newFreq: number) {
        oscs.forEach(({ osc, mult }) => {
          osc.frequency.setTargetAtTime(newFreq * mult, ctx.currentTime, 0.03);
        });
      },
      stop() {
        voiceGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        setTimeout(() => {
          oscs.forEach(({ osc }) => osc.stop());
          lfo.stop();
        }, 160);
      },
    };
  },
};

export const PipeOrganPack: DroneVoicePack = {
  id: 'pipe',
  label: 'Pipe Organ',
  createVoice(ctx, destination, freq): ActiveDroneVoice {
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    voiceGain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.09);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2200;

    const stops = [
      { mult: 1.0, amp: 0.6, type: 'triangle' as OscillatorType },
      { mult: 2.0, amp: 0.35, type: 'sine' as OscillatorType },
      { mult: 3.0, amp: 0.15, type: 'sine' as OscillatorType },
      { mult: 4.0, amp: 0.12, type: 'sine' as OscillatorType },
    ];

    const oscs = stops.map(({ mult, amp, type }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq * mult;
      g.gain.value = amp;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return { osc, mult };
    });

    filter.connect(voiceGain);
    voiceGain.connect(destination);

    return {
      setFrequency(newFreq: number) {
        oscs.forEach(({ osc, mult }) => {
          osc.frequency.setTargetAtTime(newFreq * mult, ctx.currentTime, 0.03);
        });
      },
      stop() {
        voiceGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
        setTimeout(() => oscs.forEach(({ osc }) => osc.stop()), 180);
      },
    };
  },
};

export const WarmPadPack: DroneVoicePack = {
  id: 'pad',
  label: 'Warm Pad',
  createVoice(ctx, destination, freq): ActiveDroneVoice {
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    voiceGain.gain.linearRampToValueAtTime(0.26, ctx.currentTime + 0.14);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;

    const detunes = [-7, 0, 7];
    const oscs = detunes.map((cents) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.detune.value = cents;
      osc.connect(filter);
      osc.start();
      return osc;
    });

    filter.connect(voiceGain);
    voiceGain.connect(destination);

    return {
      setFrequency(newFreq: number) {
        oscs.forEach((osc) => osc.frequency.setTargetAtTime(newFreq, ctx.currentTime, 0.04));
      },
      stop() {
        voiceGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
        setTimeout(() => oscs.forEach((osc) => osc.stop()), 200);
      },
    };
  },
};

export const PureSinePack: DroneVoicePack = {
  id: 'pure',
  label: 'Pure Sine',
  createVoice(ctx, destination, freq): ActiveDroneVoice {
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    voiceGain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.05);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(voiceGain);
    voiceGain.connect(destination);
    osc.start();

    return {
      setFrequency(newFreq: number) {
        osc.frequency.setTargetAtTime(newFreq, ctx.currentTime, 0.03);
      },
      stop() {
        voiceGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        setTimeout(() => osc.stop(), 150);
      },
    };
  },
};

export const DRONE_PACKS: Record<string, DroneVoicePack> = {
  organ: TonewheelOrganPack,
  pipe: PipeOrganPack,
  pad: WarmPadPack,
  pure: PureSinePack,
};
