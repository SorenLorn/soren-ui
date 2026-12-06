import YellowRobin from './YellowRobin';

/** 首页缩略展示：只呈现按钮本身，舞台居中 */
export default function YellowRobinPreview() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', width: 240, height: 150 }}>
      <YellowRobin>All products</YellowRobin>
    </div>
  );
}
