export default {
  name: "Glass Badge Upgrade",
  description: "五枚珠光立体徽章悬浮于升级弹窗上方，悬停按钮时主徽章翻转，蓝粉光带随指针移动。",
  poster: '/leibox/glass-badge-upgrade.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 GlassBadgeUpgradeEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
