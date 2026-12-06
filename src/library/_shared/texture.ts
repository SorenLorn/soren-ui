/**
 * 图片质感（调色）预设
 *
 * 只用 GPU 友好的 CSS 能力实现：
 * - filter 链作用在 <img> 上（合成层内，无需重绘布局）；
 * - 叠加色用伪元素 + mix-blend-mode 实现，避免逐张处理像素。
 */
export type TextureId =
  | 'none'
  | 'dark'
  | 'bright'
  | 'cinematic'
  | 'fuji'
  | 'kodak'
  | 'sony'
  | 'mono';

export interface TexturePreset {
  id: TextureId;
  label: string;
  /** 作用在图片上的 filter 链 */
  filter: string;
  /** 叠加色，配合 blend/opacity 形成色调 */
  tint: string;
  /** mix-blend-mode */
  blend: string;
  /** 叠加色不透明度 */
  opacity: number;
}

export const TEXTURE_PRESETS: TexturePreset[] = [
  {
    id: 'none',
    label: '原生',
    filter: 'none',
    tint: 'transparent',
    blend: 'normal',
    opacity: 0
  },
  {
    id: 'dark',
    label: '暗调',
    filter: 'brightness(0.78) contrast(1.12) saturate(1.05)',
    tint: '#05030c',
    blend: 'multiply',
    opacity: 0.32
  },
  {
    id: 'bright',
    label: '明亮',
    filter: 'brightness(1.16) contrast(1.02) saturate(1.08)',
    tint: '#fff0cf',
    blend: 'soft-light',
    opacity: 0.3
  },
  {
    id: 'cinematic',
    label: '电影感',
    filter: 'contrast(1.2) saturate(0.9) brightness(0.98)',
    tint: '#0d2436',
    blend: 'soft-light',
    opacity: 0.45
  },
  {
    id: 'fuji',
    label: '富士',
    filter: 'saturate(1.1) contrast(1.08) hue-rotate(-6deg)',
    tint: '#9fe0c8',
    blend: 'soft-light',
    opacity: 0.3
  },
  {
    id: 'kodak',
    label: '柯达',
    filter: 'saturate(1.16) contrast(1.04) sepia(0.08)',
    tint: '#ffc773',
    blend: 'soft-light',
    opacity: 0.28
  },
  {
    id: 'sony',
    label: '索尼',
    filter: 'saturate(1.04) contrast(1.12) hue-rotate(6deg)',
    tint: '#6fa8ff',
    blend: 'soft-light',
    opacity: 0.26
  },
  {
    id: 'mono',
    label: '黑白',
    filter: 'grayscale(1) contrast(1.1)',
    tint: '#ffffff',
    blend: 'overlay',
    opacity: 0.05
  }
];

export const DEFAULT_TEXTURE: TextureId = 'none';

const PRESET_MAP = new Map<string, TexturePreset>(TEXTURE_PRESETS.map(p => [p.id, p]));

export const getTexturePreset = (id: TextureId | string = DEFAULT_TEXTURE): TexturePreset =>
  PRESET_MAP.get(id) ?? TEXTURE_PRESETS[0];
