export default {
  name: "Status Picker",
  description: "玻璃状态圆点展开为三个选项，弹性提示气泡跟随当前选项移动。",
  poster: '/leibox/status-picker.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 StatusPickerEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
