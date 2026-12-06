import DriftWall from './DriftWall';
import type { DriftWallItem } from './DriftWall';

const ITEMS: DriftWallItem[] = Array.from({ length: 12 }, (_, index) => ({
  image: `/tiles/tile-${String(index + 1).padStart(2, '0')}.svg`,
  title: `Tile ${index + 1}`
}));

/** 首页缩略展示：缩小列数与方块尺寸 */
export default function DriftWallPreview() {
  return (
    <div style={{ width: 240, height: 150, borderRadius: 12, overflow: 'hidden', background: '#0a0d13' }}>
      <DriftWall items={ITEMS} columns={3} tileWidth={84} tileHeight={56} speed={28} tilt={12} lift={40} fade={0.5} />
    </div>
  );
}
