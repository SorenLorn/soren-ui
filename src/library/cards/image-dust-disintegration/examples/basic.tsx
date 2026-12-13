import { useEffect, useRef, useState } from 'react';
import { ImageDustDisintegration } from '../ImageDustDisintegration';

/** 组件按 1200px 设计稿绘制：桌面端先给足宽度再等比缩放，窄屏则退回真实宽度。 */
function Stage({ children }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const [box, setBox] = useState({ scale: 1, width: '100%', height: 600 });

  useEffect(() => {
    const host = outer.current;
    const content = inner.current;
    if (!host || !content) return;

    const measure = () => {
      const available = host.clientWidth;
      const base = window.innerWidth >= 800 ? 1200 : available;
      const scale = base ? Math.min(1, available / base) : 1;
      setBox({ scale, width: scale < 1 ? 1200 : '100%', height: Math.ceil(content.offsetHeight * scale) });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} data-stage="wide" style={{ width: '100%', height: box.height, overflow: 'hidden' }}>
      <div ref={inner} style={{ width: box.width, transform: `scale(${box.scale})`, transformOrigin: 'top left' }}>
        {children}
      </div>
    </div>
  );
}

/** 基础示例：保留 LeiBox 的默认参数与默认尺寸。 */
export default function Basic() {
  return (
    <Stage>
      <ImageDustDisintegration />
    </Stage>
  );
}
