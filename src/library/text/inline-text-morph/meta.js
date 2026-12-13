export default {
  name: "Inline Text Morph",
  description: "点击三处内联胶囊，相同字母连续重排，句子随宽度变化居中，贴纸图标弹性切换。",
  poster: '/leibox/inline-text-morph.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 InlineTextMorphEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
