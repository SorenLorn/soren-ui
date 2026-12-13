export default {
  name: "Gradient Cover Wall",
  description: "六张颗粒渐变封面，搭配细线纹样、缓慢漂移的色团和弹簧柔光交互。",
  poster: '/leibox/gradient-cover-wall.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 GradientCoverWallEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
