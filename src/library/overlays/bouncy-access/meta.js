export default {
  name: "Bouncy Access",
  description: "权限申请胶囊弹性展开，堆叠头像与成员列表交错切换。",
  poster: '/leibox/bouncy-access.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 BouncyAccessRequestEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
