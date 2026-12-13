export default {
  name: "Folded Emoji Scroll",
  description: "表情网格滚入上下边缘时向内弯折、压缩，搜索栏保持固定，支持搜索与选择。",
  poster: '/leibox/folded-emoji-scroll.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 FoldedEmojiScrollEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
