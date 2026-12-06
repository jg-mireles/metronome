import { ThemeConfig } from './themeTypes';

export const THEMES: Record<string, ThemeConfig> = {
  rams: {
    id: 'rams',
    label: 'RAMS',
    cssSkinAttr: 'rams',
    brandTitle: 'PULSE // LAB',
    rhythmMode: 'standard',
    startLabel: 'START',
    stopLabel: 'STOP',
  },
  eurorack: {
    id: 'eurorack',
    label: 'EURO',
    cssSkinAttr: 'eurorack',
    brandTitle: 'PULSE // MODULAR',
    rhythmMode: 'standard',
    startLabel: 'RUN',
    stopLabel: 'HALT',
  },
  swiss: {
    id: 'swiss',
    label: 'SWISS',
    cssSkinAttr: 'swiss',
    brandTitle: '01 // METRONOME',
    rhythmMode: 'standard',
    startLabel: 'START',
    stopLabel: 'STOP',
  },
  sexy: {
    id: 'sexy',
    label: 'SEXY',
    cssSkinAttr: 'sexy',
    brandTitle: 'PULSE // CLAVE',
    rhythmMode: 'clave',
    startLabel: 'GROOVE',
    stopLabel: 'STOP',
  },
  winamp: {
    id: 'winamp',
    label: 'WINAMP',
    cssSkinAttr: 'winamp',
    brandTitle: 'PULSEAMP 2.91',
    rhythmMode: 'standard',
    startLabel: 'PLAY [>]',
    stopLabel: 'STOP [■]',
  },

  // --- FUTURE DROP-IN: METROGNOME ---
  /*
  metrognome: {
    id: 'metrognome',
    label: 'GNOME',
    cssSkinAttr: 'metrognome',
    brandTitle: 'METROGNOME // GUILD',
    rhythmMode: 'standard',
    startLabel: 'CHANT',
    stopLabel: 'REST',
    defaultClickPackId: 'animal',
    defaultDronePackId: 'hurdy-gurdy',
  },
  */
};
