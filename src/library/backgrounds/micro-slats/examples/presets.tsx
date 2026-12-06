import { useState } from 'react';

import MicroSlats from '../MicroSlats';

const PRESETS = [
  { value: 'swell', label: 'Swell' },
  { value: 'tide', label: 'Tide' },
  { value: 'storm', label: 'Storm' },
  { value: 'signal', label: 'Signal' }
];

export default function MicroSlatsPresets() {
  const [preset, setPreset] = useState('swell');

  return (
    <div style={{ width: '100%' }}>
      <div style={{ height: 300, borderRadius: 14, overflow: 'hidden' }}>
        <MicroSlats preset={preset} />
      </div>

      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 10 }}>
        {PRESETS.map(item => {
          const active = item.value === preset;

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setPreset(item.value)}
              aria-pressed={active}
              style={{
                padding: '4px 12px',
                borderRadius: 999,
                border: '1px solid var(--border-primary)',
                background: active ? 'var(--color-primary)' : 'transparent',
                color: active ? '#fff' : 'var(--text-muted)',
                fontSize: 12,
                cursor: 'pointer'
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
