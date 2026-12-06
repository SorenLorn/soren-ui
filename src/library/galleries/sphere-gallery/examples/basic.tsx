import SphereGallery from '../SphereGallery';
import type { SphereGalleryItem } from '../types';

const ITEMS: SphereGalleryItem[] = Array.from({ length: 16 }, (_, index) => ({
  src: `/tiles/tile-${String(index + 1).padStart(2, '0')}.svg`,
  title: `Tile ${index + 1}`
}));

export default function SphereGalleryBasic() {
  return (
    <div style={{ width: '100%', height: 380, borderRadius: 14, overflow: 'hidden', background: '#07070c' }}>
      <SphereGallery items={ITEMS} radius={300} imageWidth={120} imageHeight={84} rotationSpeed={10} />
    </div>
  );
}
