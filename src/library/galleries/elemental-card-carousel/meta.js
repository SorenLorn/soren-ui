export default {
  name: "Elemental Card Carousel",
  description: "四张胶囊卡滑到中央，依次展开火焰、日冕、气流和花瓣，退场时留下余粒子与地面反射。",
  poster: '/leibox/elemental-card-carousel.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ElementalCardCarouselEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
