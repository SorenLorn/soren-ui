import DriftWall from '../DriftWall';
import type { DriftWallItem } from '../DriftWall';

const ITEMS: DriftWallItem[] = Array.from({ length: 12 }, (_, index) => ({
  image: `/tiles/tile-${String(index + 1).padStart(2, '0')}.svg`,
  title: `Tile ${index + 1}`
}));

export default function DriftWallBasic() {
  return (
    <div style={{ width: '100%', height: 360, borderRadius: 14, overflow: 'hidden', background: '#0a0d13' }}>
      <DriftWall items={ITEMS} columns={5} speed={42} tilt={16} lift={64} fade={0.6} drag />
    </div>
  );
}
