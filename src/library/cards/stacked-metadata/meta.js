export default {
  name: "Stacked Metadata",
  description: "优先级、日期和负责人标签相互叠放，为任务标题留出空间；悬停或聚焦时向左展开。",
  poster: '/leibox/stacked-metadata.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 StackedMetadataEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
