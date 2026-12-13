export default {
  name: "Card Swap",
  description: "点按或甩动最前面的照片，让它退到队尾，其余卡片顺势前移。",
  poster: '/leibox/card-swap.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 CardSwapEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
