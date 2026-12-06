import Galaxy from './Galaxy';

/** 首页缩略展示：降低层数与像素比 */
export default function GalaxyPreview() {
  return (
    <div style={{ width: 240, height: 150, borderRadius: 12, overflow: 'hidden', background: '#05070c' }}>
      <Galaxy transparent backgroundColor="#05070c" dpr={1} layers={3} density={1.1} starSize={1} mouseInteraction={false} />
    </div>
  );
}
