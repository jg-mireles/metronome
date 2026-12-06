export type RhythmMode = 'standard' | 'clave';

export interface ThemeConfig {
  id: string;
  label: string;
  cssSkinAttr: string;
  brandTitle: string;
  rhythmMode: RhythmMode;
  startLabel: string;
  stopLabel: string;
  defaultClickPackId?: string;
  defaultDronePackId?: string;
}
