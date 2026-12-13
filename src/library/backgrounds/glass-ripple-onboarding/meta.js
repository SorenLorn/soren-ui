export default {
  name: "Glass Ripple Onboarding",
  description: "同心玻璃波纹折射松林油画，星芒缓缓旋转。点击开始，可进入三项目标选择。",
  poster: '/leibox/glass-ripple-onboarding.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 GlassRippleOnboardingEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
