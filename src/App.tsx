import React, { useEffect, useRef, useState } from 'react';
import { MetronomeEngine, Subdivision } from './audio/metronomeEngine';
import { PolyDroneSynth } from './audio/polyDroneSynth';
import { CLICK_PACKS } from './packs/defaultClickPack';
import { DRONE_PACKS } from './packs/synthDronePacks';
import { THEMES } from './themes/themeRegistry';
import { PianoKeyboard } from './components/PianoKeyboard';
import './styles/skins.css';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const CLAVE_INDICES = [0, 3, 6, 10, 12];

function midiLabel(midi: number): string {
  const note = NOTE_NAMES[midi % 12];
  const oct = Math.floor(midi / 12) - 1;
  return `${note}${oct}`;
}

export default function App() {
  const engineRef = useRef<MetronomeEngine | null>(null);
  const droneRef = useRef<PolyDroneSynth | null>(null);

  const [themeId, setThemeId] = useState<string>('rams');
  const activeTheme = THEMES[themeId] ?? THEMES.rams;
  const isClaveTheme = activeTheme.rhythmMode === 'clave';

  const [playing, setPlaying] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [bpmDraft, setBpmDraft] = useState('120');
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [subdivision, setSubdivision] = useState<Subdivision>(1);
  const [probability, setProbability] = useState(100);
  const [clickPackId, setClickPackId] = useState('rosewood');

  const [activeBeat, setActiveBeat] = useState(-1);
  const [activeClaveSlot, setActiveClaveSlot] = useState(-1);
  const [lastPlayed, setLastPlayed] = useState(true);

  const [octave, setOctave] = useState(3);
  const [activeMidis, setActiveMidis] = useState<number[]>([]);
  const [dronePackId, setDronePackId] = useState('organ');
  const [a4, setA4] = useState(440);
  const [addFifth, setAddFifth] = useState(false);
  const [droneVolume, setDroneVolume] = useState(0.45);
  const [droneMuted, setDroneMuted] = useState(false);

  const updateBpm = (next: number) => {
    const clamped = Math.min(300, Math.max(1, Math.round(next)));
    setBpm(clamped);
    setBpmDraft(String(clamped));
  };

  const commitBpmDraft = () => {
    const parsed = Number(bpmDraft);
    if (!Number.isFinite(parsed) || bpmDraft.trim() === '') {
      setBpmDraft(String(bpm));
      return;
    }
    updateBpm(parsed);
  };

  useEffect(() => {
    const engine = new MetronomeEngine();
    engine.onVisualStep = ({ beat, sub, played, claveSlot }) => {
      if (sub === 0) {
        setActiveBeat(beat);
        setLastPlayed(played);
      }
      if (claveSlot >= 0) {
        setActiveClaveSlot(claveSlot);
      }
    };
    engineRef.current = engine;
    return () => engine.stop();
  }, []);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.config = {
      bpm,
      beatsPerBar,
      subdivision,
      probability,
      sexyClaveMode: isClaveTheme,
    };
  }, [bpm, beatsPerBar, subdivision, probability, isClaveTheme]);

  const ensureDrone = () => {
    if (!engineRef.current) return null;
    if (!droneRef.current) {
      droneRef.current = new PolyDroneSynth(engineRef.current.getContext());
    }
    return droneRef.current;
  };

  const handleClickPackChange = (id: string) => {
    setClickPackId(id);
    if (engineRef.current && CLICK_PACKS[id]) {
      engineRef.current.clickPack = CLICK_PACKS[id];
    }
  };

  const handleSelectTheme = (nextId: string) => {
    const nextTheme = THEMES[nextId];
    if (!nextTheme) return;
    setThemeId(nextId);

    if (nextTheme.rhythmMode === 'clave' && ![2, 4, 8].includes(beatsPerBar)) {
      setBeatsPerBar(4);
    }
    if (nextTheme.defaultClickPackId && CLICK_PACKS[nextTheme.defaultClickPackId]) {
      handleClickPackChange(nextTheme.defaultClickPackId);
    }
    if (nextTheme.defaultDronePackId && DRONE_PACKS[nextTheme.defaultDronePackId]) {
      setDronePackId(nextTheme.defaultDronePackId);
      ensureDrone()?.setPack(DRONE_PACKS[nextTheme.defaultDronePackId]);
    }
  };

  const togglePlay = () => {
    if (!engineRef.current) return;
    if (playing) {
      engineRef.current.stop();
      setActiveBeat(-1);
      setActiveClaveSlot(-1);
    } else {
      engineRef.current.start();
    }
    setPlaying(!playing);
  };

  const handleToggleMidi = (midi: number) => {
    const drone = ensureDrone();
    if (!drone) return;
    setActiveMidis(drone.toggleNote(midi));
  };

  const handlePackChange = (id: string) => {
    setDronePackId(id);
    ensureDrone()?.setPack(DRONE_PACKS[id]);
  };

  const handleA4Change = (nextA4: number) => {
    const clamped = Math.min(460, Math.max(400, nextA4));
    setA4(clamped);
    ensureDrone()?.setA4(clamped);
  };

  return (
    <div
      data-skin={activeTheme.cssSkinAttr}
      style={{
        background: 'var(--bg-surface)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-mono)',
        minHeight: '100vh',
        padding: '1.5rem',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 490,
          background: 'var(--bg-panel)',
          border: '1.5px solid var(--border-color)',
          borderRadius: 'var(--radius)',
          padding: '1.25rem',
        }}
      >
        {/* Header & Skin Switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: '1rem', fontSize: 11, flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>{activeTheme.brandTitle}</span>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {Object.values(THEMES).map((t) => (
              <button
                key={t.id}
                onClick={() => handleSelectTheme(t.id)}
                style={{
                  padding: '3px 7px',
                  fontSize: 10,
                  fontFamily: 'inherit',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius)',
                  background: themeId === t.id ? 'var(--accent-main)' : 'transparent',
                  color: themeId === t.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Beat or Clave Visualizer Strip */}
        {isClaveTheme ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, marginBottom: '1.25rem' }}>
            {CLAVE_INDICES.map((slot, idx) => {
              const isCurrent = activeClaveSlot === slot;
              return (
                <div
                  key={slot}
                  style={{
                    height: 26,
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius)',
                    background: isCurrent ? 'var(--accent-main)' : 'var(--bg-well)',
                    boxShadow: isCurrent ? 'var(--accent-glow)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    fontWeight: 700,
                    color: isCurrent ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {idx < 3 ? `3·${idx + 1}` : `2·${idx - 2}`}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${beatsPerBar}, 1fr)`, gap: 6, marginBottom: '1.25rem' }}>
            {Array.from({ length: beatsPerBar }).map((_, i) => {
              const isCurrent = activeBeat === i;
              return (
                <div
                  key={i}
                  style={{
                    height: 26,
                    border: isCurrent && !lastPlayed ? '1px dashed var(--border-color)' : '1px solid var(--border-color)',
                    borderRadius: 'var(--radius)',
                    background: isCurrent && lastPlayed ? 'var(--accent-main)' : 'var(--bg-well)',
                    boxShadow: isCurrent && lastPlayed ? 'var(--accent-glow)' : 'none',
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Direct-Editable BPM Readout & 1–300 Slider */}
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => updateBpm(bpm - 1)}
              style={{ padding: '4px 10px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid var(--border-color)', background: 'var(--bg-well)', color: 'inherit' }}
            >
              -
            </button>
            <input
              type="text"
              inputMode="numeric"
              aria-label="BPM"
              value={bpmDraft}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/[^0-9]/g, '').slice(0, 3);
                setBpmDraft(digitsOnly);
                const parsed = Number(digitsOnly);
                if (digitsOnly !== '' && parsed >= 1 && parsed <= 300) {
                  setBpm(parsed);
                }
              }}
              onBlur={commitBpmDraft}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  commitBpmDraft();
                  e.currentTarget.blur();
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  updateBpm(bpm + 1);
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  updateBpm(bpm - 1);
                }
              }}
              style={{
                width: 132,
                textAlign: 'center',
                fontSize: 52,
                fontWeight: 700,
                fontFamily: 'inherit',
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
                color: 'var(--text-primary)',
                background: 'var(--bg-well)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius)',
                padding: '2px 4px',
              }}
            />
            <button
              onClick={() => updateBpm(bpm + 1)}
              style={{ padding: '4px 10px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid var(--border-color)', background: 'var(--bg-well)', color: 'inherit' }}
            >
              +
            </button>
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', margin: '4px 0 8px' }}>CLICK NUMBER TO TYPE BPM (1 – 300)</div>
          <input
            type="range"
            min={1}
            max={300}
            value={bpm}
            onChange={(e) => updateBpm(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-main)' }}
          />
        </div>

        {/* Time Sig, Subdivision, and (in SEXY mode) Clave Voice */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isClaveTheme ? '1fr 1fr 1fr' : '1fr 1fr',
            gap: 8,
            marginBottom: '1rem',
            fontSize: 11,
          }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ color: 'var(--text-muted)' }}>TIME SIG</span>
            <select
              value={beatsPerBar}
              onChange={(e) => {
                const val = Number(e.target.value);
                setBeatsPerBar(val);
                if (isClaveTheme && ![2, 4, 8].includes(val)) {
                  setThemeId('rams');
                }
              }}
              style={{ padding: '6px', fontFamily: 'inherit', background: 'var(--bg-well)', color: 'inherit', border: '1px solid var(--border-color)' }}
            >
              {(isClaveTheme ? [2, 4, 8] : [2, 3, 4, 5, 6, 7, 8, 9, 12]).map((n) => (
                <option key={n} value={n}>{n}/4</option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ color: 'var(--text-muted)' }}>SUBDIV</span>
            <select
              value={subdivision}
              onChange={(e) => setSubdivision(Number(e.target.value) as Subdivision)}
              style={{ padding: '6px', fontFamily: 'inherit', background: 'var(--bg-well)', color: 'inherit', border: '1px solid var(--border-color)' }}
            >
              <option value={1}>1/4 (1x)</option>
              <option value={2}>1/8 (2x)</option>
              <option value={3}>Triplet (3x)</option>
              <option value={4}>1/16 (4x)</option>
            </select>
          </label>

          {isClaveTheme && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'var(--text-muted)' }}>CLAVE SOUND</span>
              <select
                value={clickPackId}
                onChange={(e) => handleClickPackChange(e.target.value)}
                style={{ padding: '6px', fontFamily: 'inherit', background: 'var(--bg-well)', color: 'inherit', border: '1px solid var(--border-color)' }}
              >
                {Object.values(CLICK_PACKS).map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </label>
          )}
        </div>

        {/* Beat Randomizer Probability */}
        <div style={{ marginBottom: '1.25rem', fontSize: 11 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: 'var(--text-muted)' }}>BEAT RANDOMIZER</span>
            <span style={{ fontWeight: 700 }}>{probability}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={probability}
            onChange={(e) => setProbability(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-main)' }}
          />
        </div>

        {/* Polyphonic Drone Module */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 11 }}>
            <select
              value={dronePackId}
              onChange={(e) => handlePackChange(e.target.value)}
              style={{ padding: '4px 6px', fontFamily: 'inherit', fontWeight: 700, background: 'var(--bg-well)', color: 'inherit', border: '1px solid var(--border-color)' }}
            >
              {Object.values(DRONE_PACKS).map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: 'var(--text-muted)' }}>A4:</span>
              <button onClick={() => handleA4Change(a4 - 1)} style={{ padding: '2px 6px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid var(--border-color)', background: 'var(--bg-well)', color: 'inherit' }}>-</button>
              <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{a4}Hz</span>
              <button onClick={() => handleA4Change(a4 + 1)} style={{ padding: '2px 6px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid var(--border-color)', background: 'var(--bg-well)', color: 'inherit' }}>+</button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 10, fontSize: 11 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button onClick={() => setOctave((o) => Math.max(1, o - 1))} style={{ padding: '3px 7px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid var(--border-color)', background: 'var(--bg-well)', color: 'inherit' }}>-1</button>
              <span style={{ padding: '3px 8px', border: '1px solid var(--border-color)', fontWeight: 700 }}>OCT {octave}</span>
              <button onClick={() => setOctave((o) => Math.min(6, o + 1))} style={{ padding: '3px 7px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid var(--border-color)', background: 'var(--bg-well)', color: 'inherit' }}>+1</button>
            </div>

            <div style={{ display: 'flex', gap: 4 }}>
              <button
                onClick={() => {
                  const next = !addFifth;
                  setAddFifth(next);
                  ensureDrone()?.setAddFifth(next);
                }}
                style={{
                  padding: '3px 7px',
                  fontFamily: 'inherit',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)',
                  background: addFifth ? 'var(--accent-main)' : 'var(--bg-well)',
                  color: addFifth ? 'var(--accent-contrast)' : 'inherit',
                }}
              >
                +5TH
              </button>
              <button
                onClick={() => {
                  const next = !droneMuted;
                  setDroneMuted(next);
                  ensureDrone()?.setMuted(next);
                }}
                style={{
                  padding: '3px 7px',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)',
                  background: droneMuted ? 'var(--text-primary)' : 'var(--bg-well)',
                  color: droneMuted ? 'var(--bg-surface)' : 'inherit',
                }}
              >
                {droneMuted ? 'UNMUTE' : 'MUTE'}
              </button>
              <button
                onClick={() => setActiveMidis(ensureDrone()?.clearAll() ?? [])}
                style={{ padding: '3px 7px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid var(--border-color)', background: 'var(--bg-well)', color: 'inherit' }}
              >
                CLEAR
              </button>
            </div>
          </div>

          <PianoKeyboard octave={octave} activeMidis={activeMidis} onToggleMidi={handleToggleMidi} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 10, fontSize: 10 }}>
            <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              {activeMidis.length > 0 ? `HELD: ${activeMidis.map(midiLabel).join(' · ')}` : 'TAP KEYS TO LATCH'}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, maxWidth: 160 }}>
              <span style={{ color: 'var(--text-muted)' }}>VOL</span>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.01}
                value={droneVolume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setDroneVolume(v);
                  ensureDrone()?.setVolume(v);
                }}
                style={{ width: '100%', accentColor: 'var(--accent-main)' }}
              />
            </div>
          </div>
        </div>

        {/* Transport Button */}
        <button
          onClick={togglePlay}
          style={{
            width: '100%',
            padding: '13px',
            fontFamily: 'inherit',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            border: '1.5px solid var(--border-color)',
            borderRadius: 'var(--radius)',
            background: playing ? 'var(--text-primary)' : 'var(--accent-main)',
            color: playing ? 'var(--bg-surface)' : 'var(--accent-contrast)',
          }}
        >
          {playing ? activeTheme.stopLabel : activeTheme.startLabel}
        </button>
      </div>
    </div>
  );
}
