export default {
  name: "Thinking Particles",
  description: "粒子随五个思考步骤连续变形，完成后收起并逐字显示回答，支持暂停、重播和复制。",
  poster: '/leibox/thinking-particles.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ThinkingParticlesEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
