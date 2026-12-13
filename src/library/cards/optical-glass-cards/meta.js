export default {
  name: "Optical Glass Cards",
  description: "玻璃 W 徽标圆片与八片圆盘环分别在黑白卡片中转动，两张卡片各有独立详情层。",
  poster: '/leibox/optical-glass-cards.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 OpticalGlassCardsEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
