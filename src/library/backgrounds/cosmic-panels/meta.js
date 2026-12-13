export default {
  name: "Cosmic Panels",
  description: "轨道加载、流动半色调星云和悬浮服务器组成三联宇宙视觉。",
  poster: '/leibox/cosmic-panels.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 CosmicPanelsEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
