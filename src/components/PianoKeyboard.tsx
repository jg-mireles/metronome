import React from 'react';

interface PianoKeyboardProps {
  octave: number;
  activeMidis: number[];
  onToggleMidi: (midi: number) => void;
}

const WHITE_KEYS = [
  { name: 'C', semitone: 0 },
  { name: 'D', semitone: 2 },
  { name: 'E', semitone: 4 },
  { name: 'F', semitone: 5 },
  { name: 'G', semitone: 7 },
  { name: 'A', semitone: 9 },
  { name: 'B', semitone: 11 },
];

const BLACK_KEYS = [
  { name: 'C#', semitone: 1, leftPct: 10.2 },
  { name: 'D#', semitone: 3, leftPct: 24.5 },
  { name: 'F#', semitone: 6, leftPct: 53.1 },
  { name: 'G#', semitone: 8, leftPct: 67.4 },
  { name: 'A#', semitone: 10, leftPct: 81.7 },
];

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  octave,
  activeMidis,
  onToggleMidi,
}) => {
  const baseC = (octave + 1) * 12;

  return (
    <div style={{ position: 'relative', height: 96, userSelect: 'none' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, height: '100%' }}>
        {WHITE_KEYS.map(({ name, semitone }) => {
          const midi = baseC + semitone;
          const isActive = activeMidis.includes(midi);
          return (
            <button
              key={midi}
              type="button"
              onClick={() => onToggleMidi(midi)}
              style={{
                position: 'relative',
                height: '100%',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius)',
                background: isActive ? 'var(--accent-main)' : 'var(--key-white)',
                color: isActive ? 'var(--accent-contrast)' : 'var(--text-primary)',
                boxShadow: isActive ? 'var(--accent-glow)' : 'none',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                paddingBottom: 6,
                fontFamily: 'inherit',
                fontSize: 11,
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {name}
            </button>
          );
        })}
      </div>

      {BLACK_KEYS.map(({ name, semitone, leftPct }) => {
        const midi = baseC + semitone;
        const isActive = activeMidis.includes(midi);
        return (
          <button
            key={midi}
            type="button"
            onClick={() => onToggleMidi(midi)}
            style={{
              position: 'absolute',
              top: 0,
              left: `${leftPct}%`,
              width: '8.2%',
              height: '58%',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius)',
              background: isActive ? 'var(--accent-main)' : 'var(--key-black)',
              color: isActive ? 'var(--accent-contrast)' : '#ffffff',
              boxShadow: isActive ? 'var(--accent-glow)' : 'none',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingBottom: 4,
              fontFamily: 'inherit',
              fontSize: 9,
              fontWeight: 700,
              cursor: 'pointer',
              zIndex: 2,
            }}
            title={`${name}${octave}`}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
};
