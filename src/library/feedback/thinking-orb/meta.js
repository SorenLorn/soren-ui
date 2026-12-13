export default {
  name: "Thinking Orb",
  description: "由 180 个粒子组成的状态球，在六种智能体状态间变形，也会避让指针。",
  poster: '/leibox/thinking-orb.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ThinkingOrbEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
