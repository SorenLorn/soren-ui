export default {
  name: "Window Shade Theme",
  description: "拖动舷窗遮光板，机舱随之变暗、云层被遮住，个人介绍同步切换明暗主题。",
  poster: '/leibox/window-shade-theme.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 WindowShadeThemeEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
