import YellowRobin from '../YellowRobin';

/** 默认、反色、描边与禁用四种外观；悬停抬起，按下压回阴影 */
export default function YellowRobinBasic() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <YellowRobin>All products</YellowRobin>
      <YellowRobin variant="invert">Checkout</YellowRobin>
      <YellowRobin variant="outline">Learn more</YellowRobin>
      <YellowRobin disabled>Unavailable</YellowRobin>
    </div>
  );
}
