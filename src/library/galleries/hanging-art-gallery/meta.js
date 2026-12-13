export default {
  name: "Hanging Art Gallery",
  description: "五幅画沿金属横杆悬挂，悬停时翻到正面，其余画框露出木纹、黑漆、古金、红陶和青瓷背面。",
  poster: '/leibox/hanging-art-gallery.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 HangingArtGalleryEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
