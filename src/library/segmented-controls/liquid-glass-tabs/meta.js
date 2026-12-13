export default {
  name: "Liquid Glass Tabs",
  description: "放大透镜在分段标签间滑动，折射经过的文字",
  poster: '/leibox/liquid-glass-tabs.webp',
  status: 'new',
  since: '2026-12',
  notes: [
    {
      title: '共享实现',
      text: '22 个液态玻璃组件共用同一份实现，位于 src/library/_shared/liquid-glass；此目录只保留入口与示例。'
    }
  ],
  props: [
    { name: '...', type: 'props', description: '与 LeiBox 原始组件一致，类型见共享实现中的 GlassTabs 定义。' }
  ]
};
