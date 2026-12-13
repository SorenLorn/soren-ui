export default {
  name: "Tactile Push Button",
  description: "纯 CSS 立体按钮，悬停时下沉，按住时表面内缩。",
  poster: '/leibox/tactile-push-button.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 TactilePushButtonEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
