export default {
  name: "Knoll Morph Menu",
  description: "紧凑的导航按钮通过两段弹簧动效展开菜单，每个导航项都带图片预览。",
  poster: '/leibox/knoll-morph-menu.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 KnollMorphMenuEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
