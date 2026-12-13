export default {
  name: "Image Dust Disintegration",
  description: "极光加载后，人像逐区域变清晰；删除时，原图化为彩色粒子，向上飘散。",
  poster: '/leibox/image-dust-disintegration.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ImageDustDisintegrationEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
