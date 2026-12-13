export default {
  name: 'Media Dock',
  description: '媒体库面板：方块网格展示本地图片，超出可视容量自动无缝轮播，支持上传、删除与清空。',
  poster: '/posters/media-dock.webp',
  icon: 'FolderOpen',
  status: 'stable',
  since: '2026-11',
  related: ['galleries/drift-wall', 'galleries/sphere-gallery'],
  notes: [
    {
      title: '受控组件',
      text: '面板本身不持有图片状态：images / onAdd / onRemove / onClear 全部由外部提供，可配合同目录的 useImageLibrary 使用（负责 objectURL 创建与回收、按 name|size|lastModified 去重）。'
    },
    {
      title: '容量与轮播',
      text: '用 ResizeObserver 读取容器实际尺寸，按 cellSize 计算可容纳的列 × 行；图片数量超过容量时自动切换为无缝轮播，窗口缩放与移动端都会重新计算。'
    },
    {
      title: '定位与尺寸',
      text: '面板默认绝对定位在容器右下角（right / bottom 24px，宽 min(520px, 100vw - 48px)），并限制 max-width: 100%，因此放在示例舞台等窄容器里也不会溢出；父级需要有 position: relative。'
    }
  ],
  props: [
    { name: 'images', type: 'MediaImage[]', required: true, description: '{ id, url, name } 列表' },
    { name: 'onAdd', type: '(files: FileList | File[]) => void', required: true, description: '上传回调，接收用户选择的文件' },
    { name: 'onRemove', type: '(id: string) => void', required: true, description: '删除单张图片回调' },
    { name: 'onClear', type: '() => void', required: true, description: '清空全部图片回调' },
    { name: 'cellSize', type: 'number', default: '96', description: '方块边长（px），最小 48' }
  ]
};
