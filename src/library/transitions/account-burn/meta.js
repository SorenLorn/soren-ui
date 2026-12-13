export default {
  name: "Account Burn",
  description: "长按点燃纸张，流体火焰和灰烬向外烧开画面。恢复时，燃烧边缘反向收回按钮。",
  poster: '/leibox/account-burn.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 AccountBurnEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
