export default {
  name: "Focus Switch",
  description: "拖动玻璃透镜，像素房间从白天聊天过渡到夜晚专注。",
  poster: '/leibox/focus-switch.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 FocusSwitchEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
