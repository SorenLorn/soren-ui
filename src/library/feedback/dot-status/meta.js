export default {
  name: "Dot Status",
  description: "三点胶囊随呼吸伸缩，依次显示动态 emoji，通过柔和模糊完成切换，14.4秒循环播放。",
  poster: '/leibox/dot-status.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 DotStatusEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
