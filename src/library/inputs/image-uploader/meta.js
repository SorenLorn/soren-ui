export default {
  name: 'Image Uploader',
  description: '底图设置面板：点击或拖拽换图、滑杆调整尺寸、一键恢复默认，底图与尺寸全部由外部状态受控。',
  poster: '/posters/image-uploader.webp',
  icon: 'ImageUp',
  status: 'stable',
  since: '2026-11',
  related: ['backgrounds/halftone-reveal', 'inputs/media-dock'],
  notes: [
    {
      title: '受控设计',
      text: '组件本身不保存图片：src / scale 由外部传入，选择文件后通过 FileReader 读成 data URL 再由 onSelect 交出去。因此可以接入任意状态管理，也方便和 Halftone Reveal 这类画布组件联动。'
    },
    {
      title: '拖拽与兜底',
      text: '面板内拖入文件会高亮并直接替换底图；同时监听 window 的 dragover / drop，只有在真的拖着图片时才 preventDefault，避免文件被拖到面板外时浏览器直接打开图片、把当前页面顶掉。'
    },
    {
      title: '主题与宽度',
      text: '配色全部走站点设计令牌（--text-primary / --border-primary / --color-primary 等），深色与浅色主题都能自适应；宽度 100%、最大 280px，可以直接放进侧栏或示例舞台。'
    }
  ],
  props: [
    { name: 'src', type: 'string', required: true, description: '当前底图，支持普通地址或 data URL' },
    { name: 'defaultSrc', type: 'string', required: true, description: '默认底图，用于判断是否已换图与恢复默认' },
    { name: 'scale', type: 'number', required: true, description: '底图尺寸百分比，滑杆范围 20 ~ 300' },
    { name: 'onSelect', type: '(src: string) => void', required: true, description: '选择 / 拖入 / 恢复默认后回传底图' },
    { name: 'onScaleChange', type: '(scale: number) => void', required: true, description: '滑杆拖动时回传新的百分比' },
    { name: 'onReset', type: '() => void', description: '点击恢复默认后的额外回调，可用于重建画布' }
  ]
};
