'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';

import './ImageUploader.css';

export interface ImageUploaderProps {
  /** 当前底图（可以是 data URL） */
  src: string;
  /** 默认底图，用于判断是否已换图与「恢复默认」 */
  defaultSrc: string;
  /** 底图尺寸百分比，20 ~ 300 */
  scale: number;
  onSelect: (src: string) => void;
  onScaleChange: (scale: number) => void;
  onReset?: () => void;
}

const MIN_SCALE = 20;
const MAX_SCALE = 300;

/**
 * 底图设置面板：点击或拖拽选择图片，读取为 data URL 交给外部状态，
 * 附带尺寸滑杆与「恢复默认」。组件本身不持有底图，全部由 props 受控。
 */
const ImageUploader = ({ src, defaultSrc, scale, onSelect, onScaleChange, onReset }: ImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const custom = src !== defaultSrc;

  const read = useCallback(
    (file: File | null | undefined) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        setError('请选择图片文件');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setError('');
          onSelect(reader.result);
        }
      };
      reader.onerror = () => setError('图片读取失败');
      reader.readAsDataURL(file);
    },
    [onSelect]
  );

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    read(event.target.files?.[0]);
    event.target.value = '';
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    read(event.dataTransfer.files?.[0]);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    setDragging(true);
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setDragging(false);
  };

  const reset = () => {
    setError('');
    onSelect(defaultSrc);
    onScaleChange(100);
    onReset?.();
  };

  // 拖到面板外时拦下浏览器默认行为，避免直接打开图片把当前页面顶掉
  useEffect(() => {
    const guard = (event: globalThis.DragEvent) => {
      if (Array.from(event.dataTransfer?.types ?? []).includes('Files')) event.preventDefault();
    };
    window.addEventListener('dragover', guard);
    window.addEventListener('drop', guard);
    return () => {
      window.removeEventListener('dragover', guard);
      window.removeEventListener('drop', guard);
    };
  }, []);

  return (
    <aside className="image-uploader">
      <header className="image-uploader__head">
        <span className="image-uploader__badge">底图</span>
        <h2 className="image-uploader__title">图片设置</h2>
      </header>

      <div
        className={`image-uploader__drop${dragging ? ' is-dragging' : ''}`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragEnter={onDragOver}
        onDragLeave={onDragLeave}
      >
        {custom ? (
          <img className="image-uploader__preview" src={src} alt="已上传的底图" />
        ) : (
          <span className="image-uploader__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" strokeLinecap="round" />
            </svg>
          </span>
        )}
        <p className="image-uploader__hint">{dragging ? '松手即可替换底图' : '点击选择图片，或拖拽到此区域'}</p>
        <p className="image-uploader__meta">{custom ? '点击可更换' : '支持 PNG / JPG / WebP / GIF'}</p>
      </div>

      <input ref={inputRef} className="image-uploader__input" type="file" accept="image/*" onChange={onChange} />

      {error ? <p className="image-uploader__error">{error}</p> : null}

      <div className="image-uploader__field">
        <div className="image-uploader__label">
          <span>底图大小</span>
          <span className="image-uploader__value">{scale}%</span>
        </div>
        <input
          className="image-uploader__range"
          type="range"
          min={MIN_SCALE}
          max={MAX_SCALE}
          step={1}
          value={scale}
          onChange={event => onScaleChange(Number(event.target.value))}
          aria-label="底图大小"
        />
      </div>

      <button
        className="image-uploader__reset"
        type="button"
        onClick={reset}
        disabled={!custom && scale === 100}
      >
        恢复默认
      </button>
    </aside>
  );
};

export default ImageUploader;
