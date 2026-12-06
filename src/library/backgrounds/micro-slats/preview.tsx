import MicroSlats from './MicroSlats';

/** 首页缩略展示：只呈现背景本体 */
export default function MicroSlatsPreview() {
  return (
    <div style={{ width: 240, height: 150, borderRadius: 12, overflow: 'hidden' }}>
      <MicroSlats preset="signal" interactive={false} intro={false} />
    </div>
  );
}
