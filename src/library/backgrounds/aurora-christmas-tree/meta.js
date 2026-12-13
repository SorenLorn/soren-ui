export default {
  name: "Aurora Christmas Tree",
  description: "粒子圣诞树在极光下逐层点亮，冰面映出倒影，飘雪、烟花与手写祝福随后展开。",
  poster: '/leibox/aurora-christmas-tree.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 AuroraChristmasTreeEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
