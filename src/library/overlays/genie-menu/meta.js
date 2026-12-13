export default {
  name: "Genie Menu",
  description: "液滴从圆钮中拉出，翻展成带透视的菜单，收起时快速吸回圆钮。",
  poster: '/leibox/genie-menu.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 GenieMenuEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
