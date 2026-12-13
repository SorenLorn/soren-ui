export default {
  name: "Border Beam",
  description: "一束流光沿着卡片、按钮或输入框的边缘游走。",
  poster: '/leibox/border-beam.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 BorderBeamEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
