export default {
  name: "Reasoning Effort Slider",
  description: "三档模型思考强度滑块，保留流动星空填充、随拖速变化的果冻形变与柔和吸附。",
  poster: '/leibox/reasoning-effort-slider.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ReasoningEffortSliderEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
