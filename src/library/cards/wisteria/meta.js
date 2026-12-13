export default {
  name: 'Wisteria Folder',
  description:
    '紫藤文件夹：夜色里的玻璃面板收起 12 个文件，点击展开扇形文件卡；拖入文件会生出新的花序，长按封面起风。',
  poster: '/posters/wisteria.webp',
  icon: 'Flower2',
  status: 'stable',
  since: '2026-11',
  related: ['cards/holo-card', 'galleries/drift-wall'],
  notes: [
    {
      title: '舞台坐标与缩放',
      text: '内部按 1000 × 760 设计像素排版，外层用 ResizeObserver 取 min(宽 / 1000, 高 / 760) 统一缩放整块舞台，所以任意尺寸下字标、玻璃面板与文件卡的相对比例都不会变形。父容器需要有明确宽高。'
    },
    {
      title: '文件卡',
      text: '点击封面展开最近 9 个文件，卡片按序号给出 --wf-a / --wf-shift / --wf-delay，依次「发牌」并扇形铺开；卡片可聚焦，删除键带 aria-label。删除文件会让对应的花枝逐朵散成花瓣飘走，而不是整枝消失。'
    },
    {
      title: '拖入文件与长按起风',
      text: '拖入只读取文件名、不访问内容：新文件排在最前并抽出一枝新花序，同时迸发一次花粉。按住封面 260ms 起风，时间流速在约 200ms 内降到 0.35× 并加大摆幅；松手约 420ms 恢复常速并爆开重长。鼠标、触摸、触控笔统一走 Pointer Events。'
    },
    {
      title: '渲染开销',
      text: '主枝与叶只画一次并缓存成底图；花簇每 9 朵一张离屏小图，指针靠近时按组做弹簧位移，单组重绘不影响其它组；花粉画在独立画布上逐帧清除。像素比封顶 2，文件数超过 64 会回收最旧的花序。'
    },
    {
      title: '可访问性与降级',
      text: '字标切换是 button + aria-pressed，封面用 aria-expanded / aria-controls 描述开合，光斑与花丛画布都标记 aria-hidden。prefers-reduced-motion 下关闭动画、光斑与起风，只保留字标切换与文件夹操作；staticMode 可手动进入同一状态。'
    }
  ],
  props: [
    { name: 'initialFiles', type: 'readonly string[]', description: '初始文件（只用到文件名），默认 12 个示例' },
    { name: 'staticMode', type: 'boolean', default: 'false', description: '静态模式：不跑动画与光斑，保留字标切换和文件夹开合' },
    { name: 'className', type: 'string', description: '追加到舞台根节点的样式类' }
  ]
};
