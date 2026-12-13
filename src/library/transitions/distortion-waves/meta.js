export default {
  name: "Distortion Waves",
  description: "彩色 WebGL2 波浪先向触发按钮蓄力内吸，随后带着实时 DOM 折射、色散、模糊与边缘光晕扫过卡片并切换视图。",
  poster: '/leibox/distortion-waves.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 DistortionWavesEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
