export default {
  name: "Model Ring Lookbook",
  description: "拖动带透视景深的人物环形轮播，变形为九宫格，并展开商品热点与打印式小票选购。",
  poster: '/leibox/model-ring-lookbook.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 ModelRingLookbookEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
