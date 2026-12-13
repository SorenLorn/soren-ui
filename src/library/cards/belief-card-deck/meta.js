export default {
  name: "Belief Card Deck",
  description: "像素墨迹在弧形卡组中缓慢变形。选中一张，卡牌翻至中央显示问题，周围卡牌同步虚化。",
  poster: '/leibox/belief-card-deck.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 BeliefCardDeckEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
