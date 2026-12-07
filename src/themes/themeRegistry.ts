import { ThemeConfig } from './themeTypes';

export const THEMES: Record<string, ThemeConfig> = {
  rams: {
    id: 'rams',
    label: 'I',
    cssSkinAttr: 'rams',
    brandTitle: 'STYLE I',
    rhythmMode: 'standard',
    startLabel: 'START',
    stopLabel: 'STOP',
  },
  eurorack: {
    id: 'eurorack',
    label: 'II',
    cssSkinAttr: 'eurorack',
    brandTitle: 'STYLE II',
    rhythmMode: 'standard',
    startLabel: 'RUN',
    stopLabel: 'HALT',
  },
  swiss: {
    id: 'swiss',
    label: 'III',
    cssSkinAttr: 'swiss',
    brandTitle: 'STYLE III',
    rhythmMode: 'standard',
    startLabel: 'START',
    stopLabel: 'STOP',
  },
  winamp: {
    id: 'winamp',
    label: 'IV',
    cssSkinAttr: 'winamp',
    brandTitle: 'STYLE IV',
    rhythmMode: 'standard',
    startLabel: 'PLAY [>]',
    stopLabel: 'STOP [■]',
  },
  sexy: {
    id: 'sexy',
    label: 'SEXY',
    cssSkinAttr: 'sexy',
    brandTitle: 'SEXY / CLAVE',
    rhythmMode: 'clave',
    startLabel: 'GROOVE',
    stopLabel: 'STOP',
  },
};
