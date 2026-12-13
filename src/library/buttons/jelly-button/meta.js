export default {
  name: 'Jelly Button',
  description: '果冻质感的毛玻璃胶囊：悬停轻微放大，按下时玻璃与文字分别垂直压缩；需要彩色背景衬托玻璃感。',
  poster: '/posters/jelly-button.webp',
  icon: 'Droplets',
  status: 'stable',
  since: '2026-11',
  related: ['buttons/button', 'buttons/generate-button'],
  notes: [
    {
      title: '三层玻璃',
      text: '主体是半透明渐变 + backdrop-filter（blur 16px / saturate 190%），再叠两层伪元素：顶部径向镜面高光、底部椭圆液体反光，因此背景越花，玻璃层次越明显。'
    },
    {
      title: '按压分工',
      text: '按下时玻璃本体 scaleY(0.93)、文字 scaleY(0.88)，锚点都在底部；两者分别用 110ms 与 160ms 弹性曲线，形成“果冻被压扁又弹回”的错位感。悬停只放大外层视觉层 1.025，不影响文字像素对齐。'
    },
    {
      title: '文字独立渲染',
      text: '文案单独一层并开启 geometricPrecision 与字体平滑，避免和毛玻璃一起缩放产生模糊；文字阴影保证在任何背景上都可读。'
    },
    {
      title: '尺寸与背景',
      text: '尺寸由 --jbtn-width / --jbtn-height 控制（默认 150 × 55），也可直接传 style。组件本身不画背景：请放在彩色或渐变背景上，否则毛玻璃只能看到一层白雾。'
    }
  ],
  props: [
    { name: 'children', type: 'ReactNode', default: "'Jelly Button'", description: '按钮文案' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态，取消悬停与按压反馈' },
    { name: '...rest', type: 'ButtonHTMLAttributes', description: '透传到原生 button（onClick / type / aria-* 等）' },
    { name: '--jbtn-width / --jbtn-height', type: 'CSS 变量', default: '150px / 55px', description: '通过 style 覆盖按钮尺寸' }
  ]
};
