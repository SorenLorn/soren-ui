/**
 * 核心几何层（纯函数，无 React 依赖、无 DOM 操作）
 *
 * 职责：
 * 1. 在单位球面上均匀生成点位；
 * 2. 把球面点按 yaw/pitch 旋转后做透视投影，得到屏幕位移与缩放；
 * 3. 把深度换算成景深相关的透明度/清晰度。
 *
 * 这一层不使用 CSS 3D，而是自己做透视投影，因此可以精确控制
 * 每张图片的缩放、叠放顺序与景深，不受浏览器 3D 上下文限制。
 */

export interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

export type SphereDistribution = 'fibonacci' | 'rings';

export interface SphereProjection {
  /** 相对容器中心的横向像素偏移 */
  x: number;
  /** 相对容器中心的纵向像素偏移 */
  y: number;
  /** 透视缩放系数 */
  scale: number;
  /** 归一化深度：-1 = 最远，1 = 最近 */
  depth: number;
}

export interface DepthVisual {
  /** 0 = 完全在景深带之外，1 = 处于前景清晰带 */
  focus: number;
  /** 该深度对应的不透明度 */
  opacity: number;
}

/** 可复用的投影输出容器，逐帧写入以避免每帧分配新对象（降低 GC 压力） */
export type ProjectionSink = SphereProjection;

export const clamp = (value: number, min: number, max: number): number =>
  value < min ? min : value > max ? max : value;

/**
 * 在单位球面上生成 count 个点位。
 * - fibonacci：黄金角螺旋，任意数量下都能得到接近均分的球面覆盖；
 * - rings：按纬度分层，每层点数按该层圆周长度加权，视觉上更“规整”。
 */
export const buildSpherePoints = (
  count: number,
  distribution: SphereDistribution
): SpherePoint[] => {
  const n = Math.max(1, Math.floor(count));
  if (n === 1) return [{ x: 0, y: 0, z: 1 }];

  const points: SpherePoint[] = [];

  if (distribution === 'rings') {
    const layers = Math.max(2, Math.round(Math.sqrt(n / 2)));
    const radii: number[] = [];
    for (let layer = 0; layer < layers; layer++) {
      const y = 1 - (2 * layer + 1) / layers;
      radii.push(Math.sqrt(Math.max(0.02, 1 - y * y)));
    }
    const weightSum = radii.reduce((sum, r) => sum + r, 0);

    let placed = 0;
    for (let layer = 0; layer < layers; layer++) {
      const y = 1 - (2 * layer + 1) / layers;
      const r = radii[layer];
      const remainingLayers = layers - layer - 1;
      const quota = remainingLayers === 0 ? n - placed : Math.round((n * r) / weightSum);
      const perLayer = Math.max(1, Math.min(quota, n - placed));

      for (let k = 0; k < perLayer && placed < n; k++) {
        const angle = (k / perLayer) * Math.PI * 2 + layer * 0.618;
        points.push({ x: Math.cos(angle) * r, y, z: Math.sin(angle) * r });
        placed++;
      }
    }

    // 兜底：极端数量下用斐波那契补齐，保证点位数量与图片数量一致
    const golden = Math.PI * (3 - Math.sqrt(5));
    while (points.length < n) {
      const i = points.length;
      const y = 1 - (2 * i + 1) / n;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const angle = golden * i;
      points.push({ x: Math.cos(angle) * r, y, z: Math.sin(angle) * r });
    }
    return points.slice(0, n);
  }

  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * i + 1) / n;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = golden * i;
    points.push({ x: Math.cos(angle) * r, y, z: Math.sin(angle) * r });
  }
  return points;
};

/**
 * 生成一个“投影器”闭包：三角函数与相机距离只算一次，逐帧复用以降低开销。
 * yaw / pitch 单位为弧度。
 */
export const createProjector = (
  yaw: number,
  pitch: number,
  radius: number,
  perspective: number
) => {
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const sinP = Math.sin(pitch);
  const cosP = Math.cos(pitch);

  // 相机距离必须大于半径，否则点会落到相机之后，投影结果翻转
  const camera = Math.max(perspective, radius * 1.15);

  return (point: SpherePoint): SphereProjection => {
    // 1. 绕 X 轴倾斜
    const y1 = point.y * cosP - point.z * sinP;
    const z1 = point.y * sinP + point.z * cosP;
    // 2. 绕 Y 轴自转
    const x2 = point.x * cosY + z1 * sinY;
    const z2 = z1 * cosY - point.x * sinY;

    const worldZ = z2 * radius;
    const scale = camera / (camera - worldZ);

    return {
      x: x2 * radius * scale,
      y: y1 * radius * scale,
      scale,
      depth: z2
    };
  };
};

/** 单点投影便捷方法（投影器闭包的一次性版本） */
export const projectPoint = (
  point: SpherePoint,
  yaw: number,
  pitch: number,
  radius: number,
  perspective: number
): SphereProjection => createProjector(yaw, pitch, radius, perspective)(point);

/**
 * 与 createProjector 等价，但把结果写入调用方提供的对象。
 * 逐帧渲染 96 张图片时，可省掉每帧近百次对象分配。
 */
export const createProjectorTo = (
  yaw: number,
  pitch: number,
  radius: number,
  perspective: number
) => {
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const sinP = Math.sin(pitch);
  const cosP = Math.cos(pitch);
  const camera = Math.max(perspective, radius * 1.15);

  return (point: SpherePoint, out: ProjectionSink): ProjectionSink => {
    const y1 = point.y * cosP - point.z * sinP;
    const z1 = point.y * sinP + point.z * cosP;
    const x2 = point.x * cosY + z1 * sinY;
    const z2 = z1 * cosY - point.x * sinY;

    const worldZ = z2 * radius;
    const scale = camera / (camera - worldZ);

    out.x = x2 * radius * scale;
    out.y = y1 * radius * scale;
    out.scale = scale;
    out.depth = z2;
    return out;
  };
};

/**
 * 深度 → 视觉参数。
 *
 * t ∈ [0,1]：0 = 球体最深处，1 = 最靠近相机处。
 * 景深带为 [1 - depthRange, 1]：带内保持满不透明度，带外向 depthFade 线性淡出。
 */
export const resolveDepthStyle = (
  depth: number,
  depthRange: number,
  depthFade: number
): DepthVisual => {
  const t = clamp((depth + 1) / 2, 0, 1);
  const range = clamp(depthRange, 0.05, 1);
  const focus = clamp((t - (1 - range)) / range, 0, 1);
  const fade = clamp(depthFade, 0, 1);
  return { focus, opacity: 1 - fade * (1 - focus) };
};

/** resolveDepthStyle 的零分配版本：结果写回 out */
export const resolveDepthStyleTo = (
  depth: number,
  depthRange: number,
  depthFade: number,
  out: DepthVisual
): DepthVisual => {
  const t = clamp((depth + 1) / 2, 0, 1);
  const range = clamp(depthRange, 0.05, 1);
  const focus = clamp((t - (1 - range)) / range, 0, 1);
  const fade = clamp(depthFade, 0, 1);
  out.focus = focus;
  out.opacity = 1 - fade * (1 - focus);
  return out;
};
