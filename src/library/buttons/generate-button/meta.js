export default {
  name: 'Generate Button',
  description: '深色胶囊按钮：悬停转紫色渐变并浮起，点击从落点扩散波纹，可选 WebAudio 合成音效。',
  poster: '/posters/generate-button.webp',
  icon: 'Sparkles',
  status: 'stable',
  since: '2026-11',
  related: ['buttons/button', 'buttons/icon-button'],
  notes: [
    {
      title: '波纹',
      text: 'pointerdown 时按落点计算波纹位置，直径取按钮长边的两倍，保证任意尺寸都能铺满；动画结束（animationend）后由 React 移除节点，不会累积 DOM。键盘触发没有落点，因此不产生波纹。'
    },
    {
      title: '音效',
      text: '默认关闭，打开 sound 后用振荡器实时合成两段短音：悬停 880→1200Hz / 60ms，点击 600→150Hz / 100ms。AudioContext 惰性创建，处于 suspended 时先 resume，避免首次交互被浏览器策略拦截。'
    },
    {
      title: '尺寸与阴影',
      text: '按钮宽高、圆角、阴影全部用 em：默认 font-size 16px 对应 15em × 5em（240 × 80），改一个 font-size 即可整体等比缩放。阴影色由 --gbtn-shadow-rgb 控制，深色系统下自动切成纯黑。'
    },
    {
      title: '状态',
      text: 'disabled 时屏蔽音效与波纹，并去掉立体阴影与位移；hover 与 focus-visible 共用紫色高亮，focus-visible 额外给 2px 描边保证键盘可见性。'
    }
  ],
  props: [
    { name: 'children', type: 'ReactNode', default: "'Generate'", description: '按钮文案' },
    { name: 'icon', type: 'ReactNode', description: '左侧图标，默认星芒' },
    { name: 'sound', type: 'boolean', default: 'false', description: '悬停 / 点击音效' },
    { name: 'ripple', type: 'boolean', default: 'true', description: '是否显示点击波纹' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态' },
    { name: '...rest', type: 'ButtonHTMLAttributes', description: '透传到原生 button（onClick / type / aria-* 等）' }
  ]
};
