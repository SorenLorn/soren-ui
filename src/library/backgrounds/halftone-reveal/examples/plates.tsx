import HalftoneReveal from '../HalftoneReveal';

/** CMYK 分色：白纸 + 套印偏移 + 油墨扩散，无光标时自动巡游 */
export default function HalftoneRevealPlates() {
  return (
    <div style={{ width: '100%', height: 380, borderRadius: 14, overflow: 'hidden', background: '#f4f1ea' }}>
      <HalftoneReveal
        src="/halftone/halftone.png"
        fit="contain"
        mode="color"
        shape="ellipse"
        cellSize={7}
        paperColor="#f4f1ea"
        contrast={1.25}
        roughness={0.35}
        misregistration={0.6}
        revealRadius={190}
        softness={0.75}
        wander
      />
    </div>
  );
}
