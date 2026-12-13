export default {
  name: "Pixel Toggle",
  description: "拖动开关切换日夜，像素在月亮和太阳之间散开重组，光带绕滑块转动。",
  poster: '/leibox/pixel-toggle.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 PixelToggleEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
