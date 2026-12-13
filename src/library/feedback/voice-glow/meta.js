export default {
  name: "Voice Glow",
  description: "光晕从界面边缘升起，随音量和语音状态变化。",
  poster: '/leibox/voice-glow.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 VoiceGlowEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
