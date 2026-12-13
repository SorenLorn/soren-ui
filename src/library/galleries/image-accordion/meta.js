export default {
  name: "Image Accordion",
  description: "悬停时照片弹性展开，邻图随之调整，横栏总宽保持不变。",
  poster: '/leibox/image-accordion.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ImageAccordionEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
