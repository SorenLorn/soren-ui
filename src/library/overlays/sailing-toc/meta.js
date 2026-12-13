export default {
  name: "Sailing Toc",
  description: "帆船随当前章节沿弯曲虚线移动，支持滚动跟随与点击目录平滑跳转。",
  poster: '/leibox/sailing-toc.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 SailingTocEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
