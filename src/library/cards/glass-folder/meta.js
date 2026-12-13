export default {
  name: "Glass Folder",
  description: "磨砂文件夹展开为扇形文件，支持生成纹理、添加落入动效和键盘菜单。",
  poster: '/leibox/glass-folder.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 GlassFolderEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
