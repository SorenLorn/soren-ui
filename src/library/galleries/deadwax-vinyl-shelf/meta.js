export default {
  name: "Deadwax Vinyl Shelf",
  description: "从有纸张纹理的唱片架抽出立体封套，滑出黑胶唱片，并切换为横向堆叠，背景随专辑配色变化。",
  poster: '/leibox/deadwax-vinyl-shelf.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 DeadwaxVinylShelfEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
