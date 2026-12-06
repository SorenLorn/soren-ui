import { useState } from 'react';

import DriftWall from '../DriftWall';
import type { DriftWallItem } from '../DriftWall';
import { DEFAULT_TEXTURE, TEXTURE_PRESETS } from '../../../_shared/texture';
import type { TextureId } from '../../../_shared/texture';

const ITEMS: DriftWallItem[] = Array.from({ length: 12 }, (_, index) => ({
  image: `/tiles/tile-${String(index + 1).padStart(2, '0')}.svg`,
  title: `Tile ${index + 1}`
}));

export default function DriftWallTexture() {
  const [texture, setTexture] = useState<TextureId>(DEFAULT_TEXTURE);

  return (
    <div style={{ width: '100%' }}>
      <div style={{ height: 300, borderRadius: 14, overflow: 'hidden', background: '#0a0d13' }}>
        <DriftWall items={ITEMS} columns={4} speed={36} texture={texture} dim={0.85} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 10 }}>
        {TEXTURE_PRESETS.map(preset => {
          const active = preset.id === texture;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setTexture(preset.id)}
              aria-pressed={active}
              style={{
                padding: '4px 11px',
                borderRadius: 999,
                border: '1px solid var(--border-primary)',
                background: active ? 'var(--color-primary)' : 'transparent',
                color: active ? '#fff' : 'var(--text-muted)',
                fontSize: 12,
                cursor: 'pointer'
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
