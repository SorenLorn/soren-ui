import type { CSSProperties } from 'react';
import type { TextureId } from '../../_shared/texture';

/** 单张图片配置 */
export interface SphereGalleryItem {
  /** 图片地址（本地路径、CDN 或 data URI 均可） */
  src: string;
  /** 无障碍标题，同时作为 img 的 alt */
  title?: string;
  /** 传入后卡片渲染为可点击链接 */
  href?: string;
}

export type RotationDirection = 'cw' | 'ccw';

/** 循环节奏：steady = 匀速；breath = 速度正弦呼吸；pingpong = 正反向往返 */
export type LoopRhythm = 'steady' | 'breath' | 'pingpong';

/** 球面点分布算法：fibonacci = 斐波那契螺旋（视觉最均匀）；rings = 纬度分层 */
export type SphereDistribution = 'fibonacci' | 'rings';

/**
 * 配置层 A —— 运动（只影响“怎么动”，不参与渲染结构）
 */
export interface SphereMotionConfig {
  /** 是否自动旋转，关闭后仍可拖拽 */
  autoRotate: boolean;
  /** 基准角速度，单位 度/秒 */
  rotationSpeed: number;
  /** 旋转方向 */
  rotationDirection: RotationDirection;
  /** 循环节奏模式 */
  loopRhythm: LoopRhythm;
  /** 一次完整节奏循环的时长，单位 秒 */
  loopPeriod: number;
  /** 节奏幅度：breath 模式下速度波动的比例（0-1） */
  loopDepth: number;
  /** 鼠标视差强度系数（0 = 关闭） */
  parallax: number;
  /** 指针悬停时是否暂停自转 */
  pauseOnHover: boolean;
  /** 是否允许拖拽旋转 */
  drag: boolean;
  /** 拖拽灵敏度，单位 度/像素 */
  dragSensitivity: number;
  /** 拖拽释放后的惯性强度（0 = 立即停住） */
  inertia: number;
  /** 是否尊重系统“减少动态效果”偏好 */
  respectReducedMotion: boolean;
}

/**
 * 配置层 B —— 透视与景深
 */
export interface SpherePerspectiveConfig {
  /** 相机到球心的距离（px），越小球面透视越强、前后大小差异越大 */
  perspective: number;
  /** 球体半径（px），决定整体铺开范围 */
  radius: number;
  /** 球体绕 X 轴的固定倾角（度），负值表示相机略高于球心 */
  axisTilt: number;
  /** 景深范围（0-1）：参与“清晰/明亮渐变”的前向深度带宽度，越小后方淡出越早 */
  depthRange: number;
  /** 景深淡出量（0-1）：最远处图片的不透明损失比例 */
  depthFade: number;
  /** 景深虚化上限（px）：最远处图片的模糊半径，0 = 关闭（关闭后最省性能） */
  depthBlur: number;
}

/**
 * 配置层 C —— 布局与外观
 */
export interface SphereLayoutConfig {
  /** 球面点分布算法 */
  distribution: SphereDistribution;
  /** 单张图片宽度（px） */
  imageWidth: number;
  /** 单张图片高度（px） */
  imageHeight: number;
  /** 图片圆角（px） */
  cornerRadius: number;
}

/**
 * 配置层 D —— 视图缩放（滚轮 / 触控板双指）
 */
export interface SphereZoomConfig {
  /** 是否响应鼠标滚轮与触控板双指缩放 */
  wheelZoom: boolean;
  /** 初始缩放倍数（会被 minZoom / maxZoom 约束） */
  zoom: number;
  /** 最小缩放倍数（拉远下限） */
  minZoom: number;
  /** 最大缩放倍数（拉近上限） */
  maxZoom: number;
  /** 缩放灵敏度倍数：1 约等于每滚动 100px 缩放 17% */
  zoomSpeed: number;
  /** 缩放平滑时间常数（秒）：越小越跟手，越大越绵 */
  zoomSmooth: number;
  /** true = 以光标位置为缩放中心；false = 以视图中心 */
  zoomToCursor: boolean;
}

/** 组件对外 Props：四组配置 + 数据 + 透传样式 + 事件 */
export interface SphereGalleryProps
  extends SphereMotionConfig,
    SpherePerspectiveConfig,
    SphereLayoutConfig,
    SphereZoomConfig {
  /** 图片列表 */
  items: SphereGalleryItem[];
  className?: string;
  style?: CSSProperties;
  /** 点击卡片回调（拖拽产生的误触会被自动过滤） */
  onSelect?: (item: SphereGalleryItem, index: number) => void;
  /** 帧率回调，约每 500ms 一次，便于演示页或监控使用 */
  onFps?: (fps: number) => void;
  /** 缩放值变化回调（约每 120ms 一次，值为当前平滑后的缩放倍数） */
  onZoomChange?: (zoom: number) => void;
  /** 图片质感预设（调色风格） */
  texture?: TextureId;
}

/** 组件实例方法（通过 ref 调用） */
export interface SphereGalleryHandle {
  /** 平滑回到 1×（视图中心），并清除缩放产生的位移 */
  resetZoom: () => void;
  /** 放大，factor 默认 1.25 */
  zoomIn: (factor?: number) => void;
  /** 缩小，factor 默认 1.25 */
  zoomOut: (factor?: number) => void;
  /** 读取当前平滑缩放值 */
  getZoom: () => number;
  /** 复位视角：旋转、惯性、缩放与位移一并归零 */
  resetView: () => void;
}

/** 运动引擎内部使用的运行时配置（不含 items / style） */
export interface SphereGalleryRuntimeConfig
  extends SphereMotionConfig,
    SpherePerspectiveConfig,
    SphereLayoutConfig,
    SphereZoomConfig {
  onFps?: (fps: number) => void;
  onZoomChange?: (zoom: number) => void;
}

export const MOTION_DEFAULTS: SphereMotionConfig = {
  autoRotate: true,
  rotationSpeed: 12,
  rotationDirection: 'cw',
  loopRhythm: 'breath',
  loopPeriod: 16,
  loopDepth: 0.3,
  parallax: 0.5,
  pauseOnHover: false,
  drag: true,
  dragSensitivity: 0.32,
  inertia: 0.7,
  respectReducedMotion: true
};

export const PERSPECTIVE_DEFAULTS: SpherePerspectiveConfig = {
  perspective: 1200,
  radius: 420,
  axisTilt: -10,
  depthRange: 0.75,
  depthFade: 0.6,
  depthBlur: 0
};

export const LAYOUT_DEFAULTS: SphereLayoutConfig = {
  distribution: 'fibonacci',
  imageWidth: 168,
  imageHeight: 118,
  cornerRadius: 14
};

export const ZOOM_DEFAULTS: SphereZoomConfig = {
  wheelZoom: true,
  zoom: 1,
  minZoom: 0.6,
  maxZoom: 2.4,
  zoomSpeed: 1,
  zoomSmooth: 0.12,
  zoomToCursor: true
};

/** 全部默认值（文档与演示页共用，避免默认值散落） */
export const SPHERE_GALLERY_DEFAULTS = {
  ...MOTION_DEFAULTS,
  ...PERSPECTIVE_DEFAULTS,
  ...LAYOUT_DEFAULTS,
  ...ZOOM_DEFAULTS
};
