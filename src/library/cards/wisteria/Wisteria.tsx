import { useEffect, useLayoutEffect, useMemo, useRef, useState, type DragEvent } from 'react';

import Flowers from './Flowers';
import Folder from './Folder';
import './Wisteria.css';

export interface WisteriaProps {
  /** 初始文件列表，默认 12 个示例文件名 */
  initialFiles?: readonly string[];
  /** 静态模式：不跑动画、不响应指针，只保留字标切换与文件夹本身 */
  staticMode?: boolean;
  className?: string;
}

const DEFAULT_FILES = [
  'leaf.jpg',
  'moss.mp4',
  'fern.psd',
  'stem.md',
  'roots.psd',
  'dusk.wav',
  'brume.txt',
  'dew.tif',
  'iris.svg',
  'lilac.ai',
  'vesper.md',
  'mist.mov'
];

/** 41 颗星：用取模散列铺开，避免额外随机源，保证每次渲染星图一致 */
const STARS = Array.from({ length: 41 }, (_, i) => ({
  cx: ((i + 23) * 631.373) % 1000,
  cy: ((i * i + 11) * 131.686) % 760,
  r: i % 9 === 0 ? 1.35 : 0.35 + (i % 4) * 0.14,
  opacity: 0.12 + (i % 5) * 0.045
}));

/**
 * 紫藤文件夹：夜色舞台 + 玻璃文件夹 + 程序化紫藤花序。
 *
 * 舞台按 1000 × 760 设计像素排版，外层用 ResizeObserver 换算统一缩放，
 * 因此父容器只要有宽高即可，字形与卡片比例不会被拉变形。
 */
export default function Wisteria({
  initialFiles = DEFAULT_FILES,
  staticMode = false,
  className = ''
}: WisteriaProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const [files, setFiles] = useState(() => initialFiles.map((name, id) => ({ id, name })));
  const [font, setFont] = useState<'A' | 'B' | 'C'>('A');
  const ids = useMemo(() => files.map(file => file.id), [files]);

  const [open, setOpen] = useState(false);
  const [wind, setWind] = useState(false);
  const [hold, setHold] = useState(false);
  const [burst, setBurst] = useState(0);
  const [dragging, setDragging] = useState(false);

  const serial = useRef(initialFiles.length);
  /** dragenter / dragleave 会在子元素之间冒泡，用计数抵消，避免闪烁 */
  const depth = useRef(0);

  const [reduce, setReduce] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const resize = () => setScale(Math.min(host.clientWidth / 1000, host.clientHeight / 760));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduce(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  const hasFile = (event: DragEvent<HTMLDivElement>) => Array.from(event.dataTransfer.types).includes('Files');

  const endDrag = () => {
    depth.current = 0;
    setDragging(false);
  };

  return (
    <div
      className={`wisteria-night${className ? ` ${className}` : ''}`}
      ref={hostRef}
      onDragEnter={event => {
        if (!hasFile(event)) return;
        event.preventDefault();
        depth.current += 1;
        setDragging(true);
      }}
      onDragOver={event => {
        if (!hasFile(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
        setDragging(true);
      }}
      onDragLeave={event => {
        if (hasFile(event) && (depth.current -= 1) <= 0) endDrag();
      }}
      onDragEnd={endDrag}
      onDrop={event => {
        event.preventDefault();
        endDrag();
        const additions = Array.from(event.dataTransfer.files, file => ({
          id: serial.current++,
          name: file.name
        }));
        if (additions.length) setFiles(previous => [...additions, ...previous]);
      }}
      onPointerMove={event => {
        const halo = haloRef.current;
        if (!halo || staticMode) return;
        const box = event.currentTarget.getBoundingClientRect();
        // 300 × 300 的光斑跟随指针，偏移半宽半高让圆心落在指针上
        halo.style.transform = `translate3d(${event.clientX - box.left - 150}px,${event.clientY - box.top - 150}px,0)`;
        halo.style.opacity = '.14';
      }}
      onPointerLeave={() => {
        if (haloRef.current) haloRef.current.style.opacity = '0';
      }}
    >
      <div className="w-halo" ref={haloRef} aria-hidden="true" />

      <svg className="w-stars" aria-hidden="true" viewBox="0 0 1000 760" preserveAspectRatio="none">
        {STARS.map((star, index) => (
          <circle key={index} {...star} fill="#dccce8" />
        ))}
      </svg>

      <div className="w-stage" style={{ transform: `translate(-50%,-50%) scale(${scale})` }}>
        <Flowers ids={ids} staticMode={staticMode || reduce} wind={wind} hold={hold} burst={burst} />
        <Folder
          files={files}
          total={files.length}
          font={font}
          dragging={dragging}
          open={open}
          onToggle={() => setOpen(!open)}
          onRemove={id => setFiles(list => list.filter(file => file.id !== id))}
          onWind={value => {
            if (staticMode || reduce) return;
            setWind(value);
            setHold(value);
            // 松手后爆开一次，花粉重新生长
            if (!value) setBurst(count => count + 1);
          }}
        />
      </div>

      <div className="w-fonts" role="group" aria-label="字标字体">
        {(['A', 'B', 'C'] as const).map((item, index) => (
          <button
            key={item}
            type="button"
            aria-label={['A 手写体', 'B 衬线斜体', 'C 无衬线'][index]}
            title={['手写体', '衬线斜体', '无衬线'][index]}
            aria-pressed={font === item}
            onClick={() => setFont(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
