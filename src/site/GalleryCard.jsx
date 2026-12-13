import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { prefetchComponent } from '../library/registry';

/**
 * 展示卡：预览舞台 + 信息行，整卡即链接。
 * - 有 poster 时直接输出图片，不加载预览组件（列表页不再挂载 Canvas / WebGL）
 * - 无 poster 的实时预览只在进入视口附近后挂载，并保留加载骨架
 * - 悬停 / 聚焦提前预热示例模块，缩短点开后的等待
 */
export default function GalleryCard({ item, priority = false }) {
  const frameRef = useRef(null);
  const hoverTimer = useRef(null);
  const [inView, setInView] = useState(false);

  const Preview = useMemo(() => {
    if (item.poster) return null;
    const loader = item.preview || item.load;
    return loader ? lazy(loader) : null;
  }, [item]);

  useEffect(() => {
    if (item.poster || !Preview) {
      setInView(true);
      return undefined;
    }

    const frame = frameRef.current;
    if (!frame || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    let idleId = null;
    let timerId = null;
    const reveal = () => setInView(true);

    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();

        // 进入视口后先让首屏/路由动画完成，再在空闲时初始化 Canvas / WebGL
        if (typeof window.requestIdleCallback === 'function') {
          idleId = window.requestIdleCallback(reveal, { timeout: 400 });
        } else {
          timerId = window.setTimeout(reveal, 30);
        }
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(frame);

    return () => {
      observer.disconnect();
      if (idleId !== null) window.cancelIdleCallback(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [item.poster, Preview]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const warm = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => prefetchComponent(item), 140);
  };

  const cancelWarm = () => window.clearTimeout(hoverTimer.current);

  return (
    <Link
      className="gallery-card"
      to={item.path}
      aria-label={`${item.number ? `${item.number} ` : ''}${item.name} — ${item.categoryName}`}
      onPointerEnter={warm}
      onPointerLeave={cancelWarm}
      onFocus={() => prefetchComponent(item)}
    >
      <div className="gallery-frame" inert aria-hidden="true" ref={frameRef}>
        {item.number && <span className="gallery-no">{item.number}</span>}

        {item.poster ? (
          <img
            className="gallery-poster"
            src={item.poster}
            alt=""
            width="720"
            height="540"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
          />
        ) : inView && Preview ? (
          <Suspense fallback={<span className="sh-skel sh-skel--thumb" />}>
            <div className="gallery-stage">
              <Preview />
            </div>
          </Suspense>
        ) : Preview ? (
          <span className="sh-skel sh-skel--thumb" />
        ) : null}

        <span className="gallery-hint">
          View
          <ArrowUpRight size={11} />
        </span>
      </div>

      <div className="gallery-meta">
        <span className="gallery-name">{item.name}</span>
        <span className="gallery-cat">{item.categoryName}</span>
      </div>
    </Link>
  );
}
