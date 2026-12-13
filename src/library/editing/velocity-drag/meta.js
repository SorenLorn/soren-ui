export default {
  name: "Velocity Drag",
  description: "日程卡片随拖拽速度拉伸、跟随，并在浮动状态中切换聚焦内容。",
  poster: '/leibox/velocity-drag.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 VelocityFocusDragEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
