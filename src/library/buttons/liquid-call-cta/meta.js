export default {
  name: "Liquid Call Cta",
  description: "胶囊边缘随指针拉出虹彩液态形状，断开一颗小液滴，再弹回原形。",
  poster: '/leibox/liquid-call-cta.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 LiquidCallCtaEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
