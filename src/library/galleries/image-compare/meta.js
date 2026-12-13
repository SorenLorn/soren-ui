export default {
  name: "Image Compare",
  description: "拖动分隔线对比两张图。线条随手势弯曲，快甩时滑到边缘。",
  poster: '/leibox/image-compare.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ImageCompareEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
