export default {
  name: "Retro Computer Cord",
  description: "拖动复古电脑，电源线拉紧后脱开。轻点屏幕可轮换四种 CRT 色调。",
  poster: '/leibox/retro-computer-cord.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 RetroComputerCordEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
