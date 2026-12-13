export default {
  name: "Liquid Metal",
  description: "铬金属反光在控件和文字表面流动。",
  poster: '/leibox/liquid-metal.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 LiquidMetalEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
