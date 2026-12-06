import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react';
import './SphereGallery.css';
import { useSphereMotion } from './useSphereMotion';
import { DEFAULT_TEXTURE, getTexturePreset } from '../../_shared/texture';
import {
  LAYOUT_DEFAULTS,
  MOTION_DEFAULTS,
  PERSPECTIVE_DEFAULTS,
  ZOOM_DEFAULTS
} from './types';
import type {
  SphereGalleryHandle,
  SphereGalleryItem,
  SphereGalleryProps,
  SphereGalleryRuntimeConfig
} from './types';

/**
 * SphereGallery —— 3D 透视球面图片画廊
 *
 * 分层约定（二次开发只需关注第 1 层）：
 *   1. 配置层   types.ts            所有运动/透视/布局/缩放参数与默认值
 *   2. 运动层   useSphereMotion.ts  唯一 rAF 循环，把配置换算成角度与缩放
 *   3. 几何层   sphereLayout.ts     球面点位、透视投影、景深换算（纯函数）
 *   4. 渲染层   SphereGallery.tsx   结构、事件、样式变量（与运动逻辑解耦）
 *   5. 表现层   SphereGallery.css   静态样式
 */
const SphereGallery = forwardRef<SphereGalleryHandle, SphereGalleryProps>(
  (
    {
      items,
      // —— 运动配置 ——
      autoRotate = MOTION_DEFAULTS.autoRotate,
      rotationSpeed = MOTION_DEFAULTS.rotationSpeed,
      rotationDirection = MOTION_DEFAULTS.rotationDirection,
      loopRhythm = MOTION_DEFAULTS.loopRhythm,
      loopPeriod = MOTION_DEFAULTS.loopPeriod,
      loopDepth = MOTION_DEFAULTS.loopDepth,
      parallax = MOTION_DEFAULTS.parallax,
      pauseOnHover = MOTION_DEFAULTS.pauseOnHover,
      drag = MOTION_DEFAULTS.drag,
      dragSensitivity = MOTION_DEFAULTS.dragSensitivity,
      inertia = MOTION_DEFAULTS.inertia,
      respectReducedMotion = MOTION_DEFAULTS.respectReducedMotion,
      // —— 透视与景深 ——
      perspective = PERSPECTIVE_DEFAULTS.perspective,
      radius = PERSPECTIVE_DEFAULTS.radius,
      axisTilt = PERSPECTIVE_DEFAULTS.axisTilt,
      depthRange = PERSPECTIVE_DEFAULTS.depthRange,
      depthFade = PERSPECTIVE_DEFAULTS.depthFade,
      depthBlur = PERSPECTIVE_DEFAULTS.depthBlur,
      // —— 布局与外观 ——
      distribution = LAYOUT_DEFAULTS.distribution,
      imageWidth = LAYOUT_DEFAULTS.imageWidth,
      imageHeight = LAYOUT_DEFAULTS.imageHeight,
      cornerRadius = LAYOUT_DEFAULTS.cornerRadius,
      // —— 视图缩放 ——
      wheelZoom = ZOOM_DEFAULTS.wheelZoom,
      zoom = ZOOM_DEFAULTS.zoom,
      minZoom = ZOOM_DEFAULTS.minZoom,
      maxZoom = ZOOM_DEFAULTS.maxZoom,
      zoomSpeed = ZOOM_DEFAULTS.zoomSpeed,
      zoomSmooth = ZOOM_DEFAULTS.zoomSmooth,
      zoomToCursor = ZOOM_DEFAULTS.zoomToCursor,
      // —— 质感 ——
      texture = DEFAULT_TEXTURE,
      // —— 透传 ——
      className = '',
      style,
      onSelect,
      onFps,
      onZoomChange
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

    const config: SphereGalleryRuntimeConfig = {
      autoRotate,
      rotationSpeed,
      rotationDirection,
      loopRhythm,
      loopPeriod,
      loopDepth,
      parallax,
      pauseOnHover,
      drag,
      dragSensitivity,
      inertia,
      respectReducedMotion,
      perspective,
      radius,
      axisTilt,
      depthRange,
      depthFade,
      depthBlur,
      distribution,
      imageWidth,
      imageHeight,
      cornerRadius,
      wheelZoom,
      zoom,
      minZoom,
      maxZoom,
      zoomSpeed,
      zoomSmooth,
      zoomToCursor,
      onFps,
      onZoomChange
    };

    const { handlers, resetZoom, zoomBy, getZoom, resetView } = useSphereMotion(
      containerRef,
      itemRefs,
      config,
      items.length
    );

    useImperativeHandle(
      ref,
      () => ({
        resetZoom,
        zoomIn: (factor = 1.25) => zoomBy(factor),
        zoomOut: (factor = 1.25) => zoomBy(1 / factor),
        getZoom,
        resetView
      }),
      [resetZoom, zoomBy, getZoom, resetView]
    );

    const preset = getTexturePreset(texture);

    const cssVars = {
      '--sg-item-w': `${imageWidth}px`,
      '--sg-item-h': `${imageHeight}px`,
      '--sg-radius': `${cornerRadius}px`,
      '--sg-grade-filter': preset.filter,
      '--sg-grade-tint': preset.tint,
      '--sg-grade-blend': preset.blend,
      '--sg-grade-opacity': String(preset.opacity),
      ...style
    } as CSSProperties;

    const handleClick = (
      event: ReactMouseEvent<HTMLElement>,
      item: SphereGalleryItem,
      index: number
    ) => {
      // 拖拽结束时浏览器仍会派发 click，这里过滤掉误触
      if (containerRef.current?.dataset.dragging === '1') {
        event.preventDefault();
        return;
      }
      onSelect?.(item, index);
    };

    // 空白处双击复位缩放（卡片本身的双击不触发，避免误操作链接）
    const handleDoubleClick = useCallback(
      (event: ReactMouseEvent<HTMLDivElement>) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest('.sphere-gallery__card')) return;
        resetZoom();
      },
      [resetZoom]
    );

    const renderCard = (item: SphereGalleryItem, index: number) => {
      const media = (
        <img
          src={item.src}
          alt={item.title ?? ''}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      );

      if (item.href) {
        return (
          <a
            className="sphere-gallery__card"
            href={item.href}
            target="_blank"
            rel="noreferrer noopener"
            onClick={event => handleClick(event, item, index)}
          >
            {media}
          </a>
        );
      }

      return (
        <button
          className="sphere-gallery__card"
          type="button"
          aria-label={item.title ?? `图片 ${index + 1}`}
          onClick={event => handleClick(event, item, index)}
        >
          {media}
        </button>
      );
    };

    return (
      <div
        ref={containerRef}
        className={`sphere-gallery${className ? ` ${className}` : ''}`}
        style={cssVars}
        role="group"
        aria-label="3D 球面图片画廊"
        onDoubleClick={handleDoubleClick}
        {...handlers}
      >
        {items.map((item, index) => (
          <div
            className="sphere-gallery__item"
            key={`${item.src}-${index}`}
            ref={element => {
              itemRefs.current[index] = element;
            }}
          >
            {renderCard(item, index)}
          </div>
        ))}
      </div>
    );
  }
);

SphereGallery.displayName = 'SphereGallery';

export default SphereGallery;
