export default {
  name: 'Galaxy',
  description: '纯 WebGL2 星野背景：多层星点、闪烁与鼠标斥力，内置入场动画、静态降级与 DPR 控制。',
  poster: '/posters/galaxy.webp',
  icon: 'Stars',
  status: 'stable',
  since: '2026-11',
  related: ['backgrounds/smoke-field', 'backgrounds/micro-slats'],
  notes: [
    {
      title: '渲染开销',
      text: '着色器按 layers（层数）× 每像素星点计算，dpr 与 layers 是最直接的开销开关：桌面建议 dpr 1.5 / layers 4，移动端 dpr 1 / layers 3。组件自带 visibilitychange 与 IntersectionObserver 暂停，隐藏时不空转。'
    },
    {
      title: '交互',
      text: 'mouseInteraction 开启后指针产生斥力与视差（mouseRepulsion 控制是否推开星点，repulsionStrength 控制力度），clickWarp 让点击产生一次空间扭曲；两者都只在指针位于画布内时生效。'
    },
    {
      title: '降级策略',
      text: 'disableAnimation 只渲染一帧静态星空；系统开启「减少动态效果」时组件也会走静态路径。容器需要有确定高度，组件按 100% 宽高铺满并自适应 DPR。'
    }
  ],
  props: [
    { name: 'focal', type: '[number, number]', description: '星点焦点的归一化坐标' },
    { name: 'rotation', type: '[number, number]', description: '初始旋转角（弧度）' },
    { name: 'starSpeed', type: 'number', description: '星星自身漂移速度' },
    { name: 'density', type: 'number', description: '星点密度倍数' },
    { name: 'hueShift', type: 'number', description: '色相偏移（度）' },
    { name: 'disableAnimation', type: 'boolean', default: 'false', description: '只渲染一帧静态星空' },
    { name: 'speed', type: 'number', description: '整体时间流速' },
    { name: 'mouseInteraction', type: 'boolean', default: 'true', description: '是否响应指针' },
    { name: 'glowIntensity', type: 'number', description: '光晕强度' },
    { name: 'saturation', type: 'number', description: '颜色饱和度' },
    { name: 'mouseRepulsion', type: 'boolean', default: 'false', description: '指针是否推开星点' },
    { name: 'repulsionStrength', type: 'number', description: '斥力强度' },
    { name: 'twinkleIntensity', type: 'number', description: '闪烁强度' },
    { name: 'rotationSpeed', type: 'number', description: '整体旋转速度' },
    { name: 'autoCenterRepulsion', type: 'number', description: '画面中心的自动斥力' },
    { name: 'transparent', type: 'boolean', default: 'false', description: '背景是否透明（叠在其他内容上）' },
    { name: 'lightMode', type: 'boolean', default: 'false', description: '浅色模式配色' },
    { name: 'starColors', type: 'string[]', description: '星点调色板' },
    { name: 'starSize', type: 'number', description: '星点尺寸倍数' },
    { name: 'flareIntensity', type: 'number', description: '星芒强度' },
    { name: 'layers', type: 'number', description: '星点层数，直接决定开销' },
    { name: 'direction', type: "'forward' | 'backward'", default: "'forward'", description: '星点前进方向' },
    { name: 'clickWarp', type: 'boolean', default: 'false', description: '点击是否产生空间扭曲' },
    { name: 'intro', type: 'boolean', default: 'false', description: '是否播放入场动画' },
    { name: 'backgroundColor', type: 'string', description: '背景色' },
    { name: 'opacity', type: 'number', description: '整体不透明度' },
    { name: 'dpr', type: 'number', description: '渲染像素比上限，默认跟随设备' },
    { name: 'className', type: 'string', description: '追加样式类' },
    { name: 'style', type: 'CSSProperties', description: '追加内联样式' }
  ]
};
