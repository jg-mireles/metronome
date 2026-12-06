import { ClickRole, ClickSoundPack } from '../audio/soundPack';

function triggerStandardClick(
  ctx: AudioContext,
  destination: AudioNode,
  time: number,
  role: Exclude<ClickRole, 'clave'>
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';

  const freqMap = { downbeat: 1320, beat: 880, subdivision: 660 };
  const volMap = { downbeat: 0.5, beat: 0.34, subdivision: 0.16 };

  osc.frequency.setValueAtTime(freqMap[role], time);
  gain.gain.setValueAtTime(volMap[role], time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(time);
  osc.stop(time + 0.05);
}

// Option 1: Warm Rosewood Clave (1180 Hz -> 920 Hz + hollow overtone)
export const RosewoodClavePack: ClickSoundPack = {
  id: 'rosewood',
  label: 'Rosewood',
  triggerClick(ctx, destination, time, role) {
    if (role !== 'clave') return triggerStandardClick(ctx, destination, time, role);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, time);
    osc.frequency.exponentialRampToValueAtTime(920, time + 0.018);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(2360, time);
    overtone.frequency.exponentialRampToValueAtTime(1840, time + 0.015);

    gain.gain.setValueAtTime(0.6, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.036);

    overtoneGain.gain.setValueAtTime(0.22, time);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.022);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(destination);
    overtoneGain.connect(destination);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + 0.04);
    overtone.stop(time + 0.03);
  },
};

// Option 2: Deep Marimba / Log Block (680 Hz -> 520 Hz + resonant bandpass)
export const LogBlockClavePack: ClickSoundPack = {
  id: 'log',
  label: 'Log Block',
  triggerClick(ctx, destination, time, role) {
    if (role !== 'clave') return triggerStandardClick(ctx, destination, time, role);

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, time);
    osc.frequency.exponentialRampToValueAtTime(520, time + 0.025);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, time);
    filter.Q.value = 4.5;

    gain.gain.setValueAtTime(0.85, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.055);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(destination);

    osc.start(time);
    osc.stop(time + 0.06);
  },
};

// Option 3: Crisp Acoustic Stick (1350 Hz sine body + 12ms wood transient burst)
export const AcousticStickPack: ClickSoundPack = {
  id: 'stick',
  label: 'Wood Stick',
  triggerClick(ctx, destination, time, role) {
    if (role !== 'clave') return triggerStandardClick(ctx, destination, time, role);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1350, time);
    osc.frequency.exponentialRampToValueAtTime(1020, time + 0.015);
    gain.gain.setValueAtTime(0.55, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.032);

    // Short 12ms filtered noise transient for hardwood stick attack
    const bufferSize = Math.floor(ctx.sampleRate * 0.015);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, time);
    filter.Q.value = 3.0;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.45, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.014);

    osc.connect(gain);
    gain.connect(destination);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(destination);

    osc.start(time);
    osc.stop(time + 0.035);
    noise.start(time);
  },
};

export const DefaultClickPack = RosewoodClavePack;

export const CLICK_PACKS: Record<string, ClickSoundPack> = {
  rosewood: RosewoodClavePack,
  log: LogBlockClavePack,
  stick: AcousticStickPack,
};
