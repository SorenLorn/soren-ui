export default {
  name: 'Yellow Robin',
  description: '黑底黄描边的立体按钮：悬停抬起、按下压回黄色偏移阴影，带指针高光、水波纹与加载 / 成功反馈。',
  poster: '/posters/yellow-robin.webp',
  icon: 'MousePointerClick',
  status: 'stable',
  since: '2026-12',
  related: ['buttons/button', 'buttons/generate-button', 'buttons/icon-button'],
  notes: [
    {
      title: '立体与按压',
      text: '按钮右侧带一块黄色偏移阴影，悬停时向右上抬起并加深阴影，按下时整体压向阴影位置、阴影归零；回弹使用弹性曲线，按下使用更短的时长。'
    },
    {
      title: '指针高光与水波纹',
      text: '指针高光按帧合并写入 CSS 变量（--yr-x / --yr-y），避免高频重排；水波纹在点击时从落点扩散，键盘触发时自动落在中心，动画结束（animationend）后移除节点。减少动态效果时两者都会关闭。'
    },
    {
      title: '加载与成功',
      text: 'loading 为受控状态：文案淡出、spinner 接管，期间忽略重复点击；success 反色成黄底黑字，对勾按描边路径入场，并通过 role="status" 播报加载 / 完成文案。'
    },
    {
      title: '尺寸与无障碍',
      text: '三档高度 30 / 36 / 44px、圆角 8 / 10 / 12px、字号 12.5 / 13.5 / 14.5px，与库内按钮令牌一致；键盘焦点带外描边，禁用态弱化颜色但保留可识别的按钮轮廓。'
    }
  ],
  props: [
    { name: 'children', type: 'ReactNode', default: "'All products'", description: '按钮文案' },
    { name: 'variant', type: "'solid' | 'invert' | 'outline'", default: "'solid'", description: '视觉变体：黑底黄描边 / 黄底黑字 / 透明描边' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '尺寸（高度 30 / 36 / 44px）' },
    { name: 'loading', type: 'boolean', default: 'false', description: '加载态，隐藏文案并显示 spinner，期间不触发点击' },
    { name: 'success', type: 'boolean', default: 'false', description: '成功态，反色成黄底黑字并绘制对勾，期间不触发点击' },
    { name: 'loadingLabel', type: 'string', default: "'Loading'", description: '加载态的无障碍播报文案' },
    { name: 'successLabel', type: 'string', default: "'Done'", description: '成功态的无障碍播报文案' },
    { name: 'accent', type: 'string', default: "'#ffff00'", description: '强调色，用于描边、偏移阴影与成功态底色' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态，取消悬停、按压与点击反馈' },
    { name: 'className', type: 'string', default: "''", description: '追加样式类' },
    { name: 'style', type: 'CSSProperties', description: '追加内联样式，可覆盖 --yr-* 变量' },
    { name: '...rest', type: 'ButtonHTMLAttributes', description: '透传到原生 button（onClick / type / aria-* 等）' }
  ]
};
