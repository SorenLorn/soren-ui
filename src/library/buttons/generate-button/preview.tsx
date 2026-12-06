import GenerateButton from './GenerateButton';

/** 首页缩略展示：靠 font-size 把整颗按钮等比缩到 135 × 45 */
export default function GenerateButtonPreview() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', width: 240, height: 150, background: '#0f0f0f' }}>
      <GenerateButton style={{ fontSize: 9 }} />
    </div>
  );
}
