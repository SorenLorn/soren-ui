export default {
  name: "Perforated Stamp Cards",
  description: "三张纸质卡片搭配木刻风景，保留透明齿孔、弹簧倾斜和跟随指针的纸面高光。",
  poster: '/leibox/perforated-stamp-cards.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 PerforatedStampCardsEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
