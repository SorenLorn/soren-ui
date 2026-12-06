import { useEffect, useMemo, useRef } from 'react';
import type { CSSProperties } from 'react';
import { Renderer, Program, Mesh, Triangle, RenderTarget, Texture } from 'ogl';

type Rgba = [number, number, number, number];

export interface SmokeFieldProps {
  /** 烟雾主体颜色 */
  color?: string;
  /** 受光处的亮部颜色 */
  highlightColor?: string;
  /** 烟雾浓度 0.3~2 */
  density?: number;
  /** 整体速度倍率 0.2~2 */
  speed?: number;
  /** 侧向风力 0~2 */
  wind?: number;
  /** 细节颗粒强度 0~1 */
  grain?: number;
  /** 是否响应光标搅动与点击（默认开启） */
  interactive?: boolean;
  /** 光标推力强度 0~2 */
  cursorStrength?: number;
  /** 出雾速度倍率 0.3~2.5：越大出雾越浓、推进越快 */
  emitSpeed?: number;
  /** 体积层次强度 0~1.5：越大自阴影与远近反差越明显 */
  depth?: number;
  className?: string;
  style?: CSSProperties;
}

interface Settings {
  color: Rgba;
  highlight: Rgba;
  density: number;
  speed: number;
  wind: number;
  grain: number;
  interactive: boolean;
  cursorStrength: number;
  emitSpeed: number;
  depth: number;
}

interface Pair {
  read: RenderTarget;
  write: RenderTarget;
  swap: () => void;
}

interface Fluid {
  width: number;
  height: number;
  velocity: Pair;
  ink: Pair;
  pressure: Pair;
  divergence: RenderTarget;
  curl: RenderTarget;
}

type Splat = [number, number, number, number, number];

const FIELD_SIZE = 128;
/** 内部渲染分辨率倍率：烟雾柔和，降采样可显著降低填充率开销 */
const RENDER_SCALE = 0.85;
const PRESSURE_STEPS = 16;
const PIXEL_BUDGET = 4.2e6;
/** 左侧整列喷口数量：密到互相重叠，形成一条连续的竖排出烟带 */
const EMIT_ROWS = 28;
/** 每秒每个喷口注入的浓度（总送烟量 = EMIT_ROWS × EMIT_INK_RATE ≈ 3.42/秒） */
const EMIT_INK_RATE = 0.122;
/** 送烟口半径（uv²）：等价口径 diameter = 2·√R ≈ 0.335 uv */
const EMIT_RADIUS = 0.028;

/** 默认档位（emitSpeed = 1）的总出雾量，供控制面板展示与换算 */
export const SMOKE_OUTPUT_PER_SECOND = EMIT_ROWS * EMIT_INK_RATE;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const parseColor = (value: string, fallback: Rgba): Rgba => {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return fallback;
    ctx.fillStyle = '#000000';
    ctx.fillStyle = value;
    const resolved = ctx.fillStyle;
    if (resolved.startsWith('#')) {
      const n = parseInt(resolved.slice(1), 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
    }
    const parts = resolved.match(/[\d.]+/g);
    if (!parts || parts.length < 3) return fallback;
    return [
      Number(parts[0]) / 255,
      Number(parts[1]) / 255,
      Number(parts[2]) / 255,
      parts[3] ? Number(parts[3]) : 1
    ];
  } catch {
    return fallback;
  }
};

const passVertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fluidVertex = `#version 300 es
in vec2 position;
uniform vec2 uTexel;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = position * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0);
  vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y);
  vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fluidHead = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
`;

const splatFragment = `${fluidHead}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
void main() {
  vec2 offset = vUv - uPoint;
  offset.x *= uAspect;
  float falloff = exp(-dot(offset, offset) / uRadius);
  fragColor = vec4(texture(uTarget, vUv).xyz + uValue * falloff, 1.0);
}
`;

const curlFragment = `${fluidHead}
uniform sampler2D uVelocity;
void main() {
  float left = texture(uVelocity, vL).y;
  float right = texture(uVelocity, vR).y;
  float top = texture(uVelocity, vT).x;
  float bottom = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (right - left - top + bottom), 0.0, 0.0, 1.0);
}
`;

const vorticityFragment = `${fluidHead}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uSwirl;
uniform float uDt;
void main() {
  float left = texture(uCurl, vL).x;
  float right = texture(uCurl, vR).x;
  float top = texture(uCurl, vT).x;
  float bottom = texture(uCurl, vB).x;
  float middle = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(top) - abs(bottom), abs(right) - abs(left));
  force = force / (length(force) + 0.0001) * uSwirl * middle;
  force.y = -force.y;
  vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
  fragColor = vec4(clamp(velocity, -260.0, 260.0), 0.0, 1.0);
}
`;

const divergenceFragment = `${fluidHead}
uniform sampler2D uVelocity;
void main() {
  vec2 middle = texture(uVelocity, vUv).xy;
  float left = vL.x < 0.0 ? -middle.x : texture(uVelocity, vL).x;
  float right = vR.x > 1.0 ? -middle.x : texture(uVelocity, vR).x;
  float top = vT.y > 1.0 ? -middle.y : texture(uVelocity, vT).y;
  float bottom = vB.y < 0.0 ? -middle.y : texture(uVelocity, vB).y;
  fragColor = vec4(0.5 * (right - left + top - bottom), 0.0, 0.0, 1.0);
}
`;

const pressureFragment = `${fluidHead}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float left = texture(uPressure, vL).x;
  float right = texture(uPressure, vR).x;
  float top = texture(uPressure, vT).x;
  float bottom = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  fragColor = vec4((left + right + top + bottom - divergence) * 0.25, 0.0, 0.0, 1.0);
}
`;

const projectFragment = `${fluidHead}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float left = texture(uPressure, vL).x;
  float right = texture(uPressure, vR).x;
  float top = texture(uPressure, vT).x;
  float bottom = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(right - left, top - bottom);
  fragColor = vec4(velocity, 0.0, 1.0);
}
`;

const advectFragment = `${fluidHead}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uDt;
uniform float uFade;
void main() {
  vec2 from = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  fragColor = texture(uSource, from) / (1.0 + uFade * uDt);
}
`;

const scaleFragment = `${fluidHead}
uniform sampler2D uSource;
uniform float uValue;
void main() {
  fragColor = texture(uSource, vUv) * uValue;
}
`;

/** 浓度场的轻量扩散：柔化推进前沿，避免出现硬边 */
const diffuseFragment = `${fluidHead}
uniform sampler2D uSource;
uniform float uAmount;
void main() {
  vec4 center = texture(uSource, vUv);
  vec4 neighbours = (texture(uSource, vL) + texture(uSource, vR) + texture(uSource, vT) + texture(uSource, vB)) * 0.25;
  fragColor = mix(center, neighbours, uAmount);
}
`;

/** 主导气流：从左侧缓缓推进的水平漂移 + 分层阵风 */
const forceFragment = `${fluidHead}
uniform sampler2D uVelocity;
uniform float uTime;
uniform float uDt;
uniform float uWind;
uniform float uDrift;
uniform float uLift;
void main() {
  vec2 velocity = texture(uVelocity, vUv).xy;

  // 大尺度阵风：沿高度分层，形成一浪接一浪的推进节奏
  float gust = sin(uTime * 0.24 + vUv.y * 4.2) * cos(uTime * 0.17 - vUv.x * 1.8);
  // 细碎涡动：让每层之间互相错开
  float eddy = sin(vUv.x * 6.0 + uTime * 0.31) * cos(vUv.y * 5.0 - uTime * 0.23);
  // 竖向缓慢起伏：保证烟雾有厚度而不是一条直线
  float shear = sin(uTime * 0.12 + vUv.y * 6.28) * uLift;

  // 阻尼：水平漂移最终收敛到 uDrift 左右的终端速度
  velocity -= velocity * min(1.0, uDt * 1.05);
  velocity.x += (uDrift * (0.85 + 0.3 * gust) + eddy * 7.0 * uWind) * uDt;
  velocity.y += shear * uDt;

  fragColor = vec4(clamp(velocity, -260.0, 260.0), 0.0, 1.0);
}
`;

const smokeFragment = `#version 300 es
precision highp float;
uniform sampler2D tInk;
uniform sampler2D tVelocity;
uniform vec2 uSize;
uniform vec2 uTexel;
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uHighlight;
uniform vec3 uShadow;
uniform float uDensity;
uniform float uGrain;
uniform float uDepth;
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 3; i++) {
    value += amplitude * noise(p);
    p = p * 2.03 + 11.7;
    amplitude *= 0.5;
  }
  return value;
}

// 沿流向多次抽样，把浓度抹成烟缕（spread 越大越拖尾）
float sampleInk(vec2 p, vec2 flow, float spread, float offset) {
  float acc = 0.0;
  float weight = 0.0;
  for (int i = 0; i < 3; i++) {
    float t = float(i) / 2.0;
    float w = 1.0 - t * 0.4;
    acc += texture(tInk, clamp(p - flow * t * spread + vec2(0.0, offset), 0.0, 1.0)).x * w;
    weight += w;
  }
  return acc / weight;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  // 速度单位是 texel/s，换算成 uv 位移后只需很小的拉伸量
  vec2 flow = texture(tVelocity, clamp(uv, 0.0, 1.0)).xy * uTexel * 0.05;

  // 两个低频 fbm 做域扭曲，单次高频噪声补充卷曲细节
  float warpX = fbm(uv * 2.2 + vec2(uTime * 0.035, uTime * 0.015));
  float warpY = fbm(uv * 2.2 + vec2(4.7, 2.3) - vec2(uTime * 0.026, uTime * 0.02));
  float curl = noise(uv * 11.0 + vec2(uTime * 0.09, -uTime * 0.07)) - 0.5;

  vec2 p = clamp(uv + (vec2(warpX, warpY) - 0.5) * 0.085 + curl * 0.028 + flow * 2.0, 0.0, 1.0);

  // 近景层：视差更大、拖尾更长、细节更锐；远景层：视差小、更模糊
  float near = sampleInk(p + flow * 0.6, flow * 1.15, 2.4, 0.0);
  float far = sampleInk(clamp(p * 1.05 - 0.025, 0.0, 1.0), flow * 0.45, 4.2, 0.008);

  float billow = smoothstep(0.26, 0.8, warpX);
  float fineNear = noise(p * 10.0 - vec2(uTime * 0.06, uTime * 0.05));
  float fineFar = noise(p * 5.0 + vec2(uTime * 0.03, -uTime * 0.04));

  float dNear = near * (0.3 + 1.0 * billow + 0.38 * fineNear) * uDensity;
  float dFar = far * (0.45 + 0.7 * billow + 0.2 * fineFar) * uDensity * 0.62;

  // 体积自阴影：用已平滑的层浓度估算厚度，避免出现颗粒状暗斑
  float shade = near * 0.55 + far * 0.45;
  float occlusion = clamp(1.0 - shade * 0.3 * uDepth, 0.6, 1.0);
  // 统一光向（左上）：越靠上、越靠左越亮，形成整体纵深
  float lightDir = 1.0 + 0.22 * (uv.y - 0.5) + 0.14 * (1.0 - uv.x);

  // 远近两层分别做指数映射，再按覆盖关系合成，得到纵深
  float aFar = (1.0 - exp(-max(dFar, 0.0) * 1.15)) * smoothstep(0.0, 0.3, far);
  float aNear = (1.0 - exp(-max(dNear, 0.0) * 2.2)) * smoothstep(0.0, 0.26, near);

  // 画面四边柔化，避免出现直边
  vec2 edge = smoothstep(0.0, 0.1, uv) * smoothstep(0.0, 0.1, 1.0 - uv);
  float alpha = (aNear + aFar * (1.0 - aNear)) * edge.x * edge.y;

  vec3 farColor = mix(uShadow, uColor * 0.82, clamp(fineFar * 0.8 + 0.1, 0.0, 1.0));
  vec3 nearColor = mix(uColor, uHighlight, clamp(billow * 0.88 + fineNear * 0.26, 0.0, 1.0));
  // 浓密处压暗，再按整体光向提亮：形成受光面与阴影面的反差
  nearColor *= occlusion * lightDir;
  farColor *= 0.88 + 0.12 * lightDir;

  float total = max(aNear + aFar * (1.0 - aNear), 0.0001);
  vec3 color = (nearColor * aNear + farColor * aFar * (1.0 - aNear)) / total;
  color *= 0.95 + 0.09 * hash(gl_FragCoord.xy) * uGrain;

  fragColor = vec4(color * alpha, alpha);
}
`;

const SmokeField = ({
  color = '#3E2C63',
  highlightColor = '#C9B6F5',
  density = 1,
  speed = 1,
  wind = 1.2,
  grain = 1,
  interactive = true,
  cursorStrength = 1,
  emitSpeed = 1,
  depth = 1,
  className = '',
  style
}: SmokeFieldProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<Settings | null>(null);

  const colorRgba = useMemo(() => parseColor(color, [0.24, 0.17, 0.39, 1]), [color]);
  const highlightRgba = useMemo(() => parseColor(highlightColor, [0.79, 0.71, 0.96, 1]), [highlightColor]);

  useEffect(() => {
    settingsRef.current = {
      color: colorRgba,
      highlight: highlightRgba,
      density,
      speed,
      wind,
      grain,
      interactive,
      cursorStrength,
      emitSpeed,
      depth
    };
  }, [colorRgba, highlightRgba, density, speed, wind, grain, interactive, cursorStrength, emitSpeed, depth]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const renderer = new Renderer({ alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    const gl = renderer.gl;
    if (!renderer.isWebgl2) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return undefined;
    }

    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const geometry = new Triangle(gl);
    const blank = new Texture(gl);
    const floatTargets = !!(
      gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
    );

    const dispose = (target: RenderTarget) => {
      gl.deleteFramebuffer(target.buffer);
      gl.deleteTexture(target.texture.texture);
    };

    const floatTarget = (w: number, h: number) =>
      new RenderTarget(gl, {
        width: w,
        height: h,
        depth: false,
        type: (gl as unknown as WebGL2RenderingContext).HALF_FLOAT,
        format: gl.RGBA,
        internalFormat: (gl as unknown as WebGL2RenderingContext).RGBA16F,
        minFilter: gl.LINEAR,
        magFilter: gl.LINEAR
      });

    const swapPair = (w: number, h: number): Pair => ({
      read: floatTarget(w, h),
      write: floatTarget(w, h),
      swap() {
        const next = this.read;
        this.read = this.write;
        this.write = next;
      }
    });

    const fluidTexel = { value: [1, 1] };
    const fluidPass = (fragment: string, uniforms: Record<string, { value: unknown }>) =>
      new Mesh(gl, {
        geometry,
        program: new Program(gl, {
          vertex: fluidVertex,
          fragment,
          uniforms: { uTexel: fluidTexel, ...uniforms },
          depthTest: false,
          depthWrite: false
        })
      });

    const splatPass = fluidPass(splatFragment, {
      uTarget: { value: blank },
      uAspect: { value: 1 },
      uPoint: { value: [0, 0] },
      uValue: { value: [0, 0, 0] },
      uRadius: { value: 0.01 }
    });
    const forcePass = fluidPass(forceFragment, {
      uVelocity: { value: blank },
      uTime: { value: 0 },
      uDt: { value: 0.016 },
      uWind: { value: 1 },
      uDrift: { value: 12 },
      uLift: { value: 4 }
    });
    const curlPass = fluidPass(curlFragment, { uVelocity: { value: blank } });
    const vorticityPass = fluidPass(vorticityFragment, {
      uVelocity: { value: blank },
      uCurl: { value: blank },
      uSwirl: { value: 7 },
      uDt: { value: 0.016 }
    });
    const divergencePass = fluidPass(divergenceFragment, { uVelocity: { value: blank } });
    const pressurePass = fluidPass(pressureFragment, {
      uPressure: { value: blank },
      uDivergence: { value: blank }
    });
    const projectPass = fluidPass(projectFragment, {
      uPressure: { value: blank },
      uVelocity: { value: blank }
    });
    const advectPass = fluidPass(advectFragment, {
      uVelocity: { value: blank },
      uSource: { value: blank },
      uDt: { value: 0.016 },
      uFade: { value: 1 }
    });
    const scalePass = fluidPass(scaleFragment, { uSource: { value: blank }, uValue: { value: 0 } });
    const diffusePass = fluidPass(diffuseFragment, { uSource: { value: blank }, uAmount: { value: 0.1 } });

    const smokeUniforms = {
      tInk: { value: blank },
      tVelocity: { value: blank },
      uSize: { value: [1, 1] },
      uTexel: fluidTexel,
      uTime: { value: 0 },
      uColor: { value: [0.24, 0.17, 0.39] },
      uHighlight: { value: [0.79, 0.71, 0.96] },
      uShadow: { value: [0.08, 0.05, 0.14] },
      uDensity: { value: 1 },
      uGrain: { value: 1 },
      uDepth: { value: 1 }
    };
    const smokeMesh = new Mesh(gl, {
      geometry,
      program: new Program(gl, {
        vertex: passVertex,
        fragment: smokeFragment,
        uniforms: smokeUniforms,
        depthTest: false,
        depthWrite: false
      })
    });

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let width = 1;
    let height = 1;
    let raf = 0;
    let last = performance.now();
    let time = 0;
    const pointer = { x: 0, y: 0, tracked: false };
    let visible = true;
    let alive = true;
    let fluid: Fluid | null = null;
    let resizePending = false;

    const run = (mesh: Mesh, target?: RenderTarget) => renderer.render({ scene: mesh, target, clear: false });

    const disposeFluid = () => {
      if (!fluid) return;
      [fluid.velocity, fluid.ink, fluid.pressure].forEach(pair => {
        dispose(pair.read);
        dispose(pair.write);
      });
      dispose(fluid.divergence);
      dispose(fluid.curl);
      fluid = null;
    };

    const buildFluid = () => {
      if (!floatTargets) return;
      const aspect = width / height;
      const w = Math.max(8, Math.round(aspect >= 1 ? FIELD_SIZE * aspect : FIELD_SIZE));
      const h = Math.max(8, Math.round(aspect >= 1 ? FIELD_SIZE : FIELD_SIZE / aspect));
      if (fluid && fluid.width === w && fluid.height === h) return;
      disposeFluid();
      fluid = {
        width: w,
        height: h,
        velocity: swapPair(w, h),
        ink: swapPair(w, h),
        pressure: swapPair(w, h),
        divergence: floatTarget(w, h),
        curl: floatTarget(w, h)
      };
      fluidTexel.value = [1 / w, 1 / h];
    };

    const applyResize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      renderer.dpr = Math.min((window.devicePixelRatio || 1) * RENDER_SCALE, 2, Math.sqrt(PIXEL_BUDGET / (width * height)));
      renderer.setSize(width, height);
      buildFluid();
    };

    const resize = () => {
      resizePending = true;
      start();
    };

    const splat = (pair: Pair, point: number[], value: number[], radius: number) => {
      const uniforms = splatPass.program.uniforms;
      uniforms.uTarget.value = pair.read.texture;
      uniforms.uAspect.value = width / height;
      uniforms.uPoint.value = point;
      uniforms.uValue.value = value;
      uniforms.uRadius.value = radius;
      run(splatPass, pair.write);
      pair.swap();
    };

    const stepFluid = (f: Fluid, dt: number, s: Settings) => {
      const force = forcePass.program.uniforms;
      force.uVelocity.value = f.velocity.read.texture;
      force.uTime.value = time;
      force.uDt.value = dt;
      force.uWind.value = clamp(s.wind, 0, 2.5);
      // 水平漂移速度（texel/s）：约 12 texel/s ≈ 0.09 uv/s，横穿全屏约 11 秒
      const emitScale = clamp(s.emitSpeed, 0.3, 2.5);
      force.uDrift.value = clamp(s.wind, 0, 2.5) * 12.5 * (0.78 + 0.22 * emitScale);
      force.uLift.value = 4;
      run(forcePass, f.velocity.write);
      f.velocity.swap();

      curlPass.program.uniforms.uVelocity.value = f.velocity.read.texture;
      run(curlPass, f.curl);

      const vorticity = vorticityPass.program.uniforms;
      vorticity.uVelocity.value = f.velocity.read.texture;
      vorticity.uCurl.value = f.curl.texture;
      vorticity.uSwirl.value = 7;
      vorticity.uDt.value = dt;
      run(vorticityPass, f.velocity.write);
      f.velocity.swap();

      divergencePass.program.uniforms.uVelocity.value = f.velocity.read.texture;
      run(divergencePass, f.divergence);

      scalePass.program.uniforms.uSource.value = f.pressure.read.texture;
      scalePass.program.uniforms.uValue.value = 0.8;
      run(scalePass, f.pressure.write);
      f.pressure.swap();

      pressurePass.program.uniforms.uDivergence.value = f.divergence.texture;
      for (let i = 0; i < PRESSURE_STEPS; i++) {
        pressurePass.program.uniforms.uPressure.value = f.pressure.read.texture;
        run(pressurePass, f.pressure.write);
        f.pressure.swap();
      }

      projectPass.program.uniforms.uPressure.value = f.pressure.read.texture;
      projectPass.program.uniforms.uVelocity.value = f.velocity.read.texture;
      run(projectPass, f.velocity.write);
      f.velocity.swap();

      const advect = advectPass.program.uniforms;
      advect.uDt.value = dt;
      advect.uVelocity.value = f.velocity.read.texture;
      advect.uSource.value = f.velocity.read.texture;
      advect.uFade.value = 0.32;
      run(advectPass, f.velocity.write);
      f.velocity.swap();

      advect.uVelocity.value = f.velocity.read.texture;
      advect.uSource.value = f.ink.read.texture;
      advect.uFade.value = 0.19;
      run(advectPass, f.ink.write);
      f.ink.swap();

      // 轻微扩散：让烟雾的前沿与内部过渡自然
      diffusePass.program.uniforms.uSource.value = f.ink.read.texture;
      diffusePass.program.uniforms.uAmount.value = Math.min(0.26, dt * 1.0);
      run(diffusePass, f.ink.write);
      f.ink.swap();
    };

    const clearFluid = (f: Fluid) => {
      scalePass.program.uniforms.uValue.value = 0;
      [f.velocity, f.ink, f.pressure].forEach(pair => {
        scalePass.program.uniforms.uSource.value = pair.read.texture;
        run(scalePass, pair.write);
        pair.swap();
      });
    };

    // 首帧种入左侧烟体，避免开场出现空白画面
    const seed = (f: Fluid) => {
      for (let i = 0; i < 30; i += 1) {
        const u = Math.random() * 0.2;
        const v = Math.random();
        const amount = 0.35 + Math.random() * 0.4;
        splat(f.ink, [u, v], [amount, 0, 0], 0.018 + Math.random() * 0.02);
        splat(f.velocity, [u, v], [10, (Math.random() - 0.5) * 8, 0], 0.028);
      }
    };

    // 左侧整列送烟：喷口密排重叠，任何时刻整条竖边都在出烟
    const emit = (f: Fluid, s: Settings, dt: number) => {
      const strength = clamp(s.density, 0.2, 2.5);
      const flow = clamp(s.speed, 0.05, 3);
      const emitScale = clamp(s.emitSpeed, 0.3, 2.5);

      for (let i = 0; i < EMIT_ROWS; i += 1) {
        const base = (i + 0.5) / EMIT_ROWS;
        const phase = time * (0.11 + i * 0.009) + i * 1.7;
        // 轻微上下浮动与抖动，避免出现整齐的横条，但保证相邻喷口始终重叠
        const v = clamp(base + Math.sin(phase) * 0.014 + (Math.random() - 0.5) * 0.006, 0.01, 0.99);
        // 喷口位于画面内侧一点点，让"整列喷口"在画面里看得见
        const u = clamp(0.024 + Math.sin(phase * 1.4 + i) * 0.006 + (Math.random() - 0.5) * 0.006, 0.005, 0.05);
        const radius = EMIT_RADIUS * (0.92 + 0.16 * Math.sin(phase * 0.8 + i));
        // 呼吸幅度收窄：整列持续出烟，不会出现"断层"
        // 呼吸节奏随出雾速度变化：越快越急促，成为可感知的视觉节拍
        const rhythm = time * (0.24 + 0.26 * clamp(s.emitSpeed, 0.3, 2.5)) + i * 1.9;
        const breathe = 0.82 + 0.18 * Math.sin(rhythm);
        const amount = EMIT_INK_RATE * dt * flow * strength * emitScale * (0.85 + 0.3 * ((i % 3) / 2)) * breathe;
        // 相邻喷口交替上下分流，喷柱彼此相融但保留层次
        const spread = i % 2 === 0 ? 7.5 : -7.5;

        splat(f.ink, [u, v], [amount, 0, 0], radius);
        splat(f.velocity, [u, v], [10, spread + Math.sin(phase) * 1.5, 0], radius * 1.25);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (resizePending) {
        resizePending = false;
        applyResize();
      }
      if (!alive) return;

      const settings = settingsRef.current;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!settings) return;

      time += dt * clamp(settings.speed, 0.05, 3) * (reducedMotion ? 0.35 : 1);

      if (fluid) {
        emit(fluid, settings, dt);
        stepFluid(fluid, Math.min(Math.max(dt, 1 / 240), 1 / 30), settings);
      }

      smokeUniforms.uSize.value = [
        Math.max(1, Math.round(width * renderer.dpr)),
        Math.max(1, Math.round(height * renderer.dpr))
      ];
      smokeUniforms.uTime.value = time;
      smokeUniforms.tInk.value = fluid ? fluid.ink.read.texture : blank;
      smokeUniforms.tVelocity.value = fluid ? fluid.velocity.read.texture : blank;
      smokeUniforms.uColor.value = settings.color.slice(0, 3);
      smokeUniforms.uHighlight.value = settings.highlight.slice(0, 3);
      smokeUniforms.uDensity.value = clamp(settings.density, 0.15, 2.6);
      smokeUniforms.uGrain.value = clamp(settings.grain, 0, 1);
      smokeUniforms.uDepth.value = clamp(settings.depth, 0, 1.5);
      // 暗部由主色压暗推导，保证配色一致
      smokeUniforms.uShadow.value = [
        settings.color[0] * 0.22,
        settings.color[1] * 0.2,
        settings.color[2] * 0.28
      ];
      renderer.render({ scene: smokeMesh });

      if (visible) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || !visible || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    applyResize();
    if (fluid) {
      clearFluid(fluid);
      seed(fluid);
    }

    const onVisibility = () => {
      if (!document.hidden) start();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    intersectionObserver.observe(container);
    document.addEventListener('visibilitychange', onVisibility);

    const locate = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      return { x, y, u: x / w, v: 1 - y / h, h, inside: x >= 0 && y >= 0 && x <= w && y <= h };
    };

    // 面板区域不参与搅动，避免调参时误触发烟雾
    const insideUi = (target: EventTarget | null) =>
      target instanceof Element && target.closest('[data-smoke-ui]') !== null;

    // 光标搅动：拖动速度转换为流场推力，与原来的水面手感一致
    const onPointerMove = (event: PointerEvent) => {
      const s = settingsRef.current;
      const spot = locate(event);
      if (!fluid || !s || !s.interactive || insideUi(event.target) || !spot.inside) {
        pointer.tracked = false;
        return;
      }
      if (pointer.tracked) {
        const dx = (spot.x - pointer.x) / spot.h;
        const dy = (pointer.y - spot.y) / spot.h;
        if (dx !== 0 || dy !== 0) {
          const strength = clamp(s.cursorStrength, 0, 2);
          splat(fluid.velocity, [spot.u, spot.v], [dx * 1600 * strength, dy * 1600 * strength, 0], 0.0075);
          splat(fluid.ink, [spot.u, spot.v], [0.006 * strength, 0, 0], 0.0075);
          start();
        }
      }
      pointer.x = spot.x;
      pointer.y = spot.y;
      pointer.tracked = true;
    };

    // 点击爆裂：径向推开烟体，并带出一团浓烟
    const onPointerDown = (event: PointerEvent) => {
      const s = settingsRef.current;
      const spot = locate(event);
      if (!fluid || !s || !s.interactive || insideUi(event.target) || !spot.inside) return;

      const strength = clamp(s.cursorStrength, 0, 2);
      const turn = Math.random() * Math.PI * 2;
      const jets = 5;
      for (let i = 0; i < jets; i += 1) {
        const angle = turn + (i / jets) * Math.PI * 2;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        splat(
          fluid.velocity,
          [spot.u + dx * 0.008, spot.v + dy * 0.008],
          [dx * 62 * strength, dy * 62 * strength, 0],
          0.011
        );
      }
      splat(fluid.ink, [spot.u, spot.v], [0.045 * strength, 0, 0], 0.02);
      start();
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) pointer.tracked = false;
    };
    const onBlur = () => {
      pointer.tracked = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerout', onPointerOut, { passive: true });
    window.addEventListener('blur', onBlur);

    start();

    return () => {
      alive = false;
      visible = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('blur', onBlur);
      disposeFluid();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  return <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`.trim()} style={style} />;
};

export default SmokeField;
