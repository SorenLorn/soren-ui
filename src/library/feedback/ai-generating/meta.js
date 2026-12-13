export default {
  name: "AI Generating",
  description: "20 × 20 点阵围绕两个移动焦点呼吸，呈现图片生成中的等待反馈。",
  poster: '/leibox/ai-generating.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 AiImageGenerationEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
