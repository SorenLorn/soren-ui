export default {
  name: 'Radial Button',
  description:
    '径向展开按钮：中心圆钮展开四片花瓣入口，花瓣会朝指针方向轻微偏移并倾斜，悬停其一时其余让开。',
  poster: '/posters/radial-button.webp',
  icon: 'Expand',
  status: 'stable',
  since: '2026-11',
  related: ['buttons/icon-button', 'buttons/button'],
  notes: [
    {
      title: '磁吸引擎',
      text: 'pointermove 里只算目标值，逐帧 rAF 用 lerp(EASE = 0.1) 逼近并直写 CSS 变量，不触发 React 渲染。花瓣位移上限 4px、倾斜上限 3°（半径 140px 内衰减），中心钮在 200px 内最多偏移 3px。'
    },
    {
      title: '悬停推开',
      text: '某片花瓣被悬停时，其余花瓣沿“远离被悬停片”的方向再推 3px，形成轻微的互斥感；指针离开或切到 reduced-motion 时目标归零并回弹。'
    },
    {
      title: '开合节奏',
      text: '展开时四片按 0 / 55 / 110 / 165ms 依次弹出，收起时反向 150 / 100 / 50 / 0ms 缩回；中心钮在展开时从 84px 方钮收缩成 40px 圆钮并出现旋转彩环。绽放结束后 760ms 才启用磁吸，避免两段动画叠加晃动。'
    },
    {
      title: '无障碍',
      text: '中心钮用 aria-expanded / aria-controls 描述状态，收起时花瓣容器 inert + aria-hidden；支持 Esc 与点击外部收起，收起时若焦点在花瓣上会交还中心钮。花瓣是原生 button 或链接，均带 aria-label 与 focus-visible 描边。'
    }
  ],
  props: [
    { name: 'actions', type: 'RadialAction[]', description: '花瓣入口，最多 4 个，默认 Instagram / Twitter / GitHub / Discord' },
    { name: 'actions[].label', type: 'string', description: '无障碍名称' },
    { name: 'actions[].icon', type: 'ReactNode', description: '图标节点，建议 28px' },
    { name: 'actions[].href', type: 'string', description: '传了就渲染成新标签页链接，否则渲染 button' },
    { name: 'actions[].onClick', type: '() => void', description: 'button 模式的点击回调' },
    { name: 'actions[].color', type: 'string', description: '悬停填充与环带用的品牌色' },
    { name: 'offset', type: 'number', default: '52', description: '花瓣相对中心的偏移（px）' },
    { name: 'defaultOpen', type: 'boolean', default: 'false', description: '初始是否展开' },
    { name: 'className', type: 'string', description: '追加样式类' },
    { name: 'style', type: 'CSSProperties', description: '追加内联样式，可覆盖 --rbtn-card / --rbtn-corner 等变量' }
  ]
};
