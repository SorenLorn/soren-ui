export default {
  name: "Thinking Orbs",
  description: "九种粒子球动效，分别表现搜索、推理、聆听和其他 AI 工作状态。",
  poster: '/leibox/thinking-orbs.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ThinkingOrbsEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
