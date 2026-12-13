export default {
  name: "Bot Avatars",
  description: "十八种 Canvas 2D 头像会张望、工作或进入睡眠。",
  poster: '/leibox/bot-avatars.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 BotAvatarsEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
