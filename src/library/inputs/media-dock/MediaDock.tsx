import { useEffect, useRef, useState } from 'react';
import './MediaDock.css';
import type { MediaImage } from './useImageLibrary';

const DEFAULT_CELL = 96;
const GAP = 8;

interface MediaDockProps {
  images: MediaImage[];
  onAdd: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  /** 方块边长（px），由外部的尺寸调节项驱动 */
  cellSize?: number;
}

/**
 * 媒体库：方块网格展示；当图片数量超过可视容量时，自动切换为无缝轮播。
 * 容量按容器实际尺寸实时计算（ResizeObserver），所以窗口缩放、移动端都能自适应。
 */
const MediaDock = ({ images, onAdd, onRemove, onClear, cellSize }: MediaDockProps) => {
  const areaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const cell = Math.max(48, Math.round(cellSize ?? DEFAULT_CELL));

  useEffect(() => {
    const element = areaRef.current;
    if (!element) return;
    const observer = new ResizeObserver(entries => {
      const rect = entries[0].contentRect;
      setSize({ w: rect.width, h: rect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const cols = Math.max(1, Math.floor((size.w + GAP) / (cell + GAP)));
  const rows = Math.max(1, Math.floor((size.h + GAP) / (cell + GAP)));
  const capacity = Math.max(1, cols * rows);
  const carousel = images.length > capacity;

  return (
    <section className="dock" aria-label="本地图片库">
      <header className="dock__head">
        <span className="dock__title">
          媒体库
          <span className="dock__count">{images.length}</span>
        </span>
        <div className="dock__actions">
          <button className="chip" type="button" onClick={() => inputRef.current?.click()}>
            上传图片
          </button>
          {images.length > 0 && (
            <button className="chip" type="button" onClick={onClear}>
              清空
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          className="dock__input"
          type="file"
          accept="image/*"
          multiple
          onChange={event => {
            if (event.target.files) onAdd(event.target.files);
            event.target.value = '';
          }}
        />
      </header>

      <div className={`dock__area${carousel ? ' is-carousel' : ''}`} ref={areaRef}>
        {images.length === 0 ? (
          <button className="dock__empty" type="button" onClick={() => inputRef.current?.click()}>
            <strong>拖拽或点击上传</strong>
          </button>
        ) : carousel ? (
          <div className="dock__marquee">
            <div
              className="dock__track"
              style={{ animationDuration: `${Math.max(14, images.length * 2.4)}s` }}
            >
              {[...images, ...images].map((image, index) => (
                <figure
                  className="dock__cell"
                  key={`${image.id}-${index}`}
                  style={{ width: cell, height: cell }}
                >
                  <img src={image.url} alt={image.name} decoding="async" draggable={false} />
                  {index < images.length && (
                    <button
                      className="dock__remove"
                      type="button"
                      aria-label={`移除 ${image.name}`}
                      onClick={() => onRemove(image.id)}
                    >
                      ×
                    </button>
                  )}
                </figure>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="dock__grid"
            style={{ gridTemplateColumns: `repeat(${cols}, ${cell}px)` }}
          >
            {images.map(image => (
              <figure
                className="dock__cell"
                key={image.id}
                style={{ width: cell, height: cell }}
              >
                <img src={image.url} alt={image.name} decoding="async" draggable={false} />
                <button
                  className="dock__remove"
                  type="button"
                  aria-label={`移除 ${image.name}`}
                  onClick={() => onRemove(image.id)}
                >
                  ×
                </button>
              </figure>
            ))}
          </div>
        )}
      </div>

      <p className="dock__hint">
        {`${cell} 像素 · ${images.length} 张${carousel ? ' · 轮播' : ''}`}
      </p>
    </section>
  );
};

export default MediaDock;
