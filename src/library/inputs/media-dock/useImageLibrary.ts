import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface MediaImage {
  /** 去重键：name|size|lastModified */
  id: string;
  /** object URL，直接指向原始文件字节 */
  url: string;
  name: string;
  size: number;
}

export interface ImageLibrary {
  images: MediaImage[];
  addFiles: (input: FileList | File[]) => void;
  removeImage: (id: string) => void;
  clearImages: () => void;
}

/**
 * 本地图片库
 *
 * 原图导入的关键点：
 * - 用 `URL.createObjectURL(file)` 直接引用磁盘上的原始文件，**不做任何 canvas 重编码/缩放**，
 *   因此画质零损失、内存占用也最小（浏览器按需解码）；
 * - 只接受 image/*，数量不设上限；
 * - 按 `name|size|lastModified` 去重，避免重复拖入同一张图；
 * - 状态属于「调用方」而不是画廊组件：把它提到不会被卸载的层级（如 App），
 *   界面切换时图片与 objectURL 都不会被销毁；只有真正的宿主卸载才统一 revoke。
 */
export const useImageLibrary = (): ImageLibrary => {
  const [images, setImages] = useState<MediaImage[]>([]);
  const imagesRef = useRef<MediaImage[]>([]);
  imagesRef.current = images;

  const addFiles = useCallback((input: FileList | File[]) => {
    const files = Array.from(input).filter(file => file.type.startsWith('image/'));
    if (files.length === 0) return;

    const created: MediaImage[] = files.map(file => ({
      id: `${file.name}|${file.size}|${file.lastModified}`,
      url: URL.createObjectURL(file),
      name: file.name,
      size: file.size
    }));

    setImages(prev => {
      const seen = new Set(prev.map(item => item.id));
      const next = prev.slice();
      for (const item of created) {
        if (seen.has(item.id)) {
          URL.revokeObjectURL(item.url);
          continue;
        }
        seen.add(item.id);
        next.push(item);
      }
      return next;
    });
  }, []);

  const removeImage = useCallback((id: string) => {
    setImages(prev => {
      const target = prev.find(item => item.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter(item => item.id !== id);
    });
  }, []);

  const clearImages = useCallback(() => {
    setImages(prev => {
      prev.forEach(item => URL.revokeObjectURL(item.url));
      return [];
    });
  }, []);

  useEffect(
    () => () => {
      imagesRef.current.forEach(item => URL.revokeObjectURL(item.url));
    },
    []
  );

  // 稳定引用，避免下游（useFileDrop / MediaDock）因对象身份变化反复重建回调
  return useMemo(
    () => ({ images, addFiles, removeImage, clearImages }),
    [images, addFiles, removeImage, clearImages]
  );
};
