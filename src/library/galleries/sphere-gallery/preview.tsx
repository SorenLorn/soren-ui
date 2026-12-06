import SphereGallery from './SphereGallery';
import type { SphereGalleryItem } from './types';

const ITEMS: SphereGalleryItem[] = Array.from({ length: 16 }, (_, index) => ({
  src: `/tiles/tile-${String(index + 1).padStart(2, '0')}.svg`,
  title: `Tile ${index + 1}`
}));

/** 首页缩略展示：缩小半径与卡片尺寸 */
export default function SphereGalleryPreview() {
  return (
    <div style={{ width: 240, height: 150, borderRadius: 12, overflow: 'hidden', background: '#07070c' }}>
      <SphereGallery
        items={ITEMS}
        radius={150}
        imageWidth={66}
        imageHeight={46}
        depthBlur={0}
        wheelZoom={false}
        drag={false}
        parallax={0}
      />
    </div>
  );
}
