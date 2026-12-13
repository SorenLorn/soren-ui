export default {
  name: "Liquid Glass Button Group",
  description: "多个操作共用一体玻璃表面，支持分隔与键盘导航",
  poster: '/leibox/liquid-glass-button-group.webp',
  status: 'new',
  since: '2026-12',
  notes: [
    {
      title: '共享实现',
      text: '22 个液态玻璃组件共用同一份实现，位于 src/library/_shared/liquid-glass；此目录只保留入口与示例。'
    }
  ],
  props: [
    { name: '...', type: 'props', description: '与 LeiBox 原始组件一致，类型见共享实现中的 GlassButtonGroup 定义。' }
  ]
};
