import { useRef } from 'react';

import SphereGallery from '../SphereGallery';
import type { SphereGalleryHandle, SphereGalleryItem } from '../types';

const ITEMS: SphereGalleryItem[] = Array.from({ length: 16 }, (_, index) => ({
  src: `/tiles/tile-${String(index + 1).padStart(2, '0')}.svg`,
  title: `Tile ${index + 1}`
}));

const ACTIONS = [
  { label: '放大', run: (handle: SphereGalleryHandle | null) => handle?.zoomIn() },
  { label: '缩小', run: (handle: SphereGalleryHandle | null) => handle?.zoomOut() },
  { label: '复位视角', run: (handle: SphereGalleryHandle | null) => handle?.resetView() }
];

/** 通过 ref 调用命令式方法：滚轮缩放之外也提供按钮控制 */
export default function SphereGalleryZoom() {
  const galleryRef = useRef<SphereGalleryHandle>(null);

  return (
    <div style={{ width: '100%' }}>
      <div style={{ height: 320, borderRadius: 14, overflow: 'hidden', background: '#07070c' }}>
        <SphereGallery ref={galleryRef} items={ITEMS} radius={280} imageWidth={110} imageHeight={76} wheelZoom />
      </div>

      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 10 }}>
        {ACTIONS.map(action => (
          <button
            key={action.label}
            type="button"
            onClick={() => action.run(galleryRef.current)}
            style={{
              padding: '4px 11px',
              borderRadius: 999,
              border: '1px solid var(--border-primary)',
              background: 'transparent',
              color: 'var(--text-muted)',
              fontSize: 12,
              cursor: 'pointer'
            }}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
