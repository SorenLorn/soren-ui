export default {
  name: "Liquid Glass Navigation",
  description: "圆角玻璃菜单折射缓慢移动的花景，在三组导航间弹簧变形，高光随选项滑动。",
  poster: '/leibox/liquid-glass-navigation.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 LiquidGlassNavigationEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
