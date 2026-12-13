export default {
  name: 'Smoke Field',
  description: '体积烟雾背景：WebGL 流体求解 + 近远双层视差，烟雾自左侧连续涌入，光标搅动、单击成团。',
  poster: '/posters/smoke-field.webp',
  icon: 'Wind',
  status: 'stable',
  since: '2026-11',
  related: ['backgrounds/micro-slats', 'inputs/emit-speed-control'],
  notes: [
    {
      title: '交互方式',
      text: '移动光标会持续搅动烟雾，单击在指针位置掀起一团浓烟；这些效果依赖 interactive 开启（默认开启），关闭后只保留自动出雾与流动。'
    },
    {
      title: '出雾与层次',
      text: 'emitSpeed 控制左侧喷口的送烟速率，越大雾墙推进越快、遮蔽感越强；depth 控制近远两层的视差与自阴影，越大体积感越明显。两者都不改变分辨率，只影响着色器参数。'
    },
    {
      title: '与出雾控制面板的联动',
      text: 'Emit Speed Control 通过 value / onChange 受控驱动 emitSpeed；面板里的「出雾量 / 秒」按 28 × 0.122 ≈ 3.42 的基准换算，如需自定义烟雾量，可给该组件传 outputPerSecond。'
    },
    {
      title: '性能说明',
      text: '内部流体网格固定 128，渲染分辨率按 0.85 倍降采样并受 4.2M 像素预算约束；离屏或切到后台时会自动暂停，重新可见后再续跑。父容器需要有明确高度，组件会自适应铺满。'
    }
  ],
  props: [
    { name: 'color', type: 'string', default: "'#3E2C63'", description: '烟雾主体颜色' },
    { name: 'highlightColor', type: 'string', default: "'#C9B6F5'", description: '受光亮部颜色' },
    { name: 'density', type: 'number', default: '1', description: '烟雾浓度 0.3 ~ 2' },
    { name: 'speed', type: 'number', default: '1', description: '整体速度倍率 0.2 ~ 2' },
    { name: 'wind', type: 'number', default: '1.2', description: '侧向风力 0 ~ 2' },
    { name: 'grain', type: 'number', default: '1', description: '细节颗粒强度 0 ~ 1' },
    { name: 'interactive', type: 'boolean', default: 'true', description: '是否响应光标搅动与点击' },
    { name: 'cursorStrength', type: 'number', default: '1', description: '光标推力强度 0 ~ 2' },
    { name: 'emitSpeed', type: 'number', default: '1', description: '出雾速度倍率 0.3 ~ 2.5' },
    { name: 'depth', type: 'number', default: '1', description: '体积层次强度 0 ~ 1.5' },
    { name: 'className', type: 'string', default: "''", description: '追加样式类' },
    { name: 'style', type: 'CSSProperties', description: '追加内联样式' }
  ]
};
