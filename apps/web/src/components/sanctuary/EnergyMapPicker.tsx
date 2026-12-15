'use client';

import {
  AMBIENT_SOUNDS,
  AURA_PALETTE,
  AmbientSoundId,
  MOOD_DEFINITIONS,
  MoodTag,
} from '@soulsync/shared';

interface EnergyMapPickerProps {
  currentMood: MoodTag;
  auraColor: string;
  ambientSound: AmbientSoundId;
  onSync: (next: {
    auraColor?: string;
    currentMood?: MoodTag;
    ambientSound?: AmbientSoundId;
  }) => Promise<void>;
}

export function EnergyMapPicker({
  currentMood,
  auraColor,
  ambientSound,
  onSync,
}: EnergyMapPickerProps) {
  return (
    <section aria-labelledby="mood-heading" className="glass rounded-3xl p-4">
      <h2 id="mood-heading" className="font-display text-sm font-semibold text-white">
        Tâm trạng, Hào quang & Âm thanh nền
      </h2>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {MOOD_DEFINITIONS.map((mood) => {
          const active = mood.id === currentMood;
          return (
            <button
              key={mood.id}
              type="button"
              aria-pressed={active}
              onClick={() => void onSync({ currentMood: mood.id, auraColor: mood.defaultAura })}
              className={`tap-target justify-start gap-2 rounded-xl border px-3 text-left text-xs font-medium transition ${
                active
                  ? 'border-indigo-400 bg-indigo-500/20 text-white'
                  : 'border-slate-700/80 bg-slate-900/60 text-slate-200 hover:border-slate-500'
              }`}
            >
              <span aria-hidden="true">{mood.symbol}</span>
              <span className="truncate">{mood.labelVi}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {AURA_PALETTE.map((c) => (
          <button
            key={c.hex}
            type="button"
            aria-label={`Chọn màu hào quang ${c.nameVi}`}
            aria-pressed={auraColor === c.hex}
            onClick={() => void onSync({ auraColor: c.hex })}
            className={`tap-target gap-2 rounded-full border px-3 text-xs text-slate-100 ${
              auraColor === c.hex ? 'border-white bg-slate-800' : 'border-slate-700 bg-slate-900/60'
            }`}
          >
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.hex }} />
            <span>{c.nameVi}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {AMBIENT_SOUNDS.map((sound) => (
          <button
            key={sound.id}
            type="button"
            aria-pressed={ambientSound === sound.id}
            onClick={() => void onSync({ ambientSound: sound.id })}
            className={`tap-target rounded-xl border px-3 text-xs font-medium ${
              ambientSound === sound.id
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                : 'border-slate-700 bg-slate-900/60 text-slate-200'
            }`}
          >
            {sound.labelVi}
          </button>
        ))}
      </div>
    </section>
  );
}
