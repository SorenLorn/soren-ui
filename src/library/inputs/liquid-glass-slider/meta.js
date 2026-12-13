export default {
  name: "Liquid Glass Slider",
  description: "滑块展开为宽透镜，拖动时折射轨道并弹性伸展",
  poster: '/leibox/liquid-glass-slider.webp',
  status: 'new',
  since: '2026-12',
  notes: [
    {
      title: '共享实现',
      text: '22 个液态玻璃组件共用同一份实现，位于 src/library/_shared/liquid-glass；此目录只保留入口与示例。'
    }
  ],
  props: [
    { name: '...', type: 'props', description: '与 LeiBox 原始组件一致，类型见共享实现中的 RangeSlider 定义。' }
  ]
};
