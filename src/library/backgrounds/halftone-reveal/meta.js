export default {
  name: 'Halftone Reveal',
  description:
    '半调印刷显现：底图先渲染成丝网网点，光标划过处网点被“冲开”露出原图；支持单色、双色与 CMYK / RGB 分色。',
  poster: '/posters/halftone-reveal.webp',
  icon: 'Aperture',
  status: 'stable',
  since: '2026-11',
  related: ['inputs/image-uploader', 'backgrounds/galaxy'],
  notes: [
    {
      title: '两趟渲染',
      text: 'MASK 在离屏帧缓冲里累积指针轨迹（半分辨率、双缓冲乒乓），VIEW 再把轨迹遮罩与网点图混合：遮罩内是高清照片，遮罩外是网点。linger 控制轨迹每秒衰减的速度，softness 控制边缘羽化。'
    },
    {
      title: '三种分色',
      text: 'mono 只用 inkColor 一层网点；duotone 用两套不同角度（base 与 base + 30°）的网点叠加 inkColor / accentColor；color 按 CMYK（浅底）或 RGB（深底）分色，各色版带 misregistration 套印偏移，模拟印刷错版。'
    },
    {
      title: '底图适配与拖拽',
      text: 'fit + imageScale 决定底图绘制尺寸，fitHeight 可把适配基准固定为某个参考高度（例如与视口对齐的舞台高度）。draggable 打开后可按住拖拽平移，位移被限制在 KEEP_VISIBLE = 0.35，保证底图始终有 35% 留在视口内。'
    },
    {
      title: '按需渲染',
      text: '只有指针进入、轨迹残留、爆闪或入场动画未结束时才持续跑 rAF；静止后自动停帧，参数变化只补画一帧。配合 IntersectionObserver 与 visibilitychange，离屏或切到后台都会暂停。prefers-reduced-motion 下关闭入场与自动巡游。'
    },
    {
      title: '抠图与底色',
      text: '加载后采样底图四边像素：如果边缘颜色足够统一且没有透明像素，就认为是“抠图 + 纯色底”，按平均底色做一次 key 抠除，避免网点铺满整块背景。透明 PNG 则直接走 alpha 通道。'
    }
  ],
  props: [
    { name: 'src', type: 'string', description: '底图地址，默认一张远程示例照片' },
    { name: 'fit', type: "'contain' | 'cover'", default: "'cover'", description: '底图适配方式' },
    { name: 'imageScale', type: 'number', default: '1', description: '底图缩放倍数，范围 0.1 ~ 4' },
    { name: 'fitHeight', type: 'number', default: '0', description: '计算适配比例时的参考高度，0 = 跟随容器实际高度' },
    { name: 'draggable', type: 'boolean', default: 'false', description: '是否允许拖拽平移底图' },
    { name: 'mode', type: "'mono' | 'duotone' | 'color'", default: "'mono'", description: '分色模式' },
    { name: 'shape', type: "'dot' | 'ellipse' | 'square' | 'diamond' | 'line' | 'cross'", default: "'dot'", description: '网点形状' },
    { name: 'cellSize', type: 'number', default: '6', description: '网点栅格尺寸（px），范围 2 ~ 80' },
    { name: 'angle', type: 'number', default: '45', description: '网点栅格旋转角（度）' },
    { name: 'dotScale', type: 'number', default: '1', description: '网点最大半径系数，范围 0.2 ~ 2' },
    { name: 'inkColor', type: 'string', default: "'#120f17'", description: '主色：单色模式的网点色，双色模式的第一层' },
    { name: 'accentColor', type: 'string', default: "'#ff4f2a'", description: '辅色：双色模式的第二层网点' },
    { name: 'paperColor', type: 'string', default: "'#ffffff'", description: '纸张色，网点之间的底色' },
    { name: 'contrast', type: 'number', default: '1.1', description: '对比度' },
    { name: 'brightness', type: 'number', default: '0', description: '提亮 / 压暗，0 为不变' },
    { name: 'invert', type: 'boolean', default: 'false', description: '反相网点深浅' },
    { name: 'roughness', type: 'number', default: '0', description: '网点边缘噪声 0 ~ 1，模拟油墨扩散' },
    { name: 'misregistration', type: 'number', default: '0', description: '套印偏移 0 ~ 1，分色模式各色版错位' },
    { name: 'revealRadius', type: 'number', default: '160', description: '显现半径（px）' },
    { name: 'softness', type: 'number', default: '0.6', description: '显现边缘柔和度 0 ~ 1' },
    { name: 'linger', type: 'number', default: '1.2', description: '移开光标后遮罩残留秒数，0 = 立即消失' },
    { name: 'reverse', type: 'boolean', default: 'false', description: '反向显现：清晰照片铺满、网点只在遮罩内' },
    { name: 'wander', type: 'boolean', default: 'false', description: '无光标时自动巡游显现' },
    { name: 'clickBurst', type: 'boolean', default: 'true', description: '点击时产生一次扩散爆闪' },
    { name: 'intro', type: 'boolean', default: 'true', description: '首帧的网点生长动画' },
    { name: 'className', type: 'string', description: '追加样式类' },
    { name: 'style', type: 'CSSProperties', description: '追加内联样式' }
  ]
};
