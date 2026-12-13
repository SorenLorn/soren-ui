export default {
  name: "Upload Tile",
  description: "上传时粒子逐步拼成附件，失败、取消或移除时散开。",
  poster: '/leibox/upload-tile.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 UploadTrayEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
