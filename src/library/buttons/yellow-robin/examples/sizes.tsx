import YellowRobin from '../YellowRobin';

/** 三档尺寸：高度 30 / 36 / 44px，与库内按钮规格一致 */
export default function YellowRobinSizes() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <YellowRobin size="sm">Small</YellowRobin>
      <YellowRobin size="md">Medium</YellowRobin>
      <YellowRobin size="lg">Large</YellowRobin>
    </div>
  );
}
