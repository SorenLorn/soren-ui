import HalftoneReveal from '../HalftoneReveal';

/** 单色网点：光标划过处网点冲开，露出原图；可按住拖拽平移底图 */
export default function HalftoneRevealBasic() {
  return (
    <div style={{ width: '100%', height: 380, borderRadius: 14, overflow: 'hidden', background: '#120f17' }}>
      <HalftoneReveal
        src="/halftone/halftone.png"
        fit="contain"
        draggable
        mode="mono"
        shape="dot"
        cellSize={6}
        angle={45}
        inkColor="#f4f1ea"
        paperColor="#120f17"
        revealRadius={170}
        linger={1.4}
      />
    </div>
  );
}
