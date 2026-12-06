import HalftoneReveal from './HalftoneReveal';

/** 首页缩略展示：更密的网点、更小的显现半径 */
export default function HalftoneRevealPreview() {
  return (
    <div style={{ width: 240, height: 150, overflow: 'hidden', background: '#120f17' }}>
      <HalftoneReveal
        src="/halftone/halftone.png"
        fit="contain"
        cellSize={5}
        inkColor="#f4f1ea"
        paperColor="#120f17"
        revealRadius={110}
        linger={1.6}
      />
    </div>
  );
}
