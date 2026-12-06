import SmokeField from './SmokeField';

/** 首页缩略展示：只呈现背景本体 */
export default function SmokeFieldPreview() {
  return (
    <div style={{ width: 240, height: 150, borderRadius: 12, overflow: 'hidden', background: '#05040a' }}>
      <SmokeField emitSpeed={1.2} depth={1} />
    </div>
  );
}
