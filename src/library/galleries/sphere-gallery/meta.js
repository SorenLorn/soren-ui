export default {
  name: 'Sphere Gallery',
  description: '3D 球面图片画廊：斐波那契球面布点、景深淡出与虚化、呼吸式自转，支持拖拽旋转、惯性与滚轮缩放。',
  poster: '/posters/sphere-gallery.webp',
  icon: 'Orbit',
  status: 'stable',
  since: '2026-11',
  related: ['galleries/drift-wall', 'backgrounds/galaxy'],
  notes: [
    {
      title: '分层结构',
      text: '组件按「配置层 types.ts → 运动层 useSphereMotion.ts → 几何层 sphereLayout.ts → 渲染层 SphereGallery.tsx → 表现层 SphereGallery.css」拆分，二次开发只需改配置层，运动与投影逻辑无需触碰。'
    },
    {
      title: '悬停与拖拽',
      text: '指针横向拖动旋转球体，松手后有惯性；拖拽位移超过阈值时会抑制紧随其后的点击，避免误触 onSelect；pauseOnHover 开启后指针停留即暂停自转，移开恢复。'
    },
    {
      title: '缩放与命令式 API',
      text: '滚轮/触控板双指在 minZoom ~ maxZoom 之间缩放，zoomToCursor 决定以光标还是视图中心为锚点；也可通过 ref 调用 resetZoom / zoomIn / zoomOut / getZoom / resetView。'
    },
    {
      title: '景深与质感',
      text: 'depthRange 控制参与清晰渐变的深度带宽度，depthFade 控制最远处的不透明度损失，depthBlur 为最远处的虚化半径（默认 0，关闭最省性能）；texture 复用共享模块 _shared/texture.ts 的调色预设。'
    }
  ],
  props: [
    { name: 'items', type: 'SphereGalleryItem[]', required: true, description: '{ src, title?, href? } 列表' },
    { name: 'autoRotate', type: 'boolean', default: 'true', description: '是否自动旋转，关闭后仍可拖拽' },
    { name: 'rotationSpeed', type: 'number', default: '12', description: '基准角速度（度/秒）' },
    { name: 'rotationDirection', type: "'cw' | 'ccw'", default: "'cw'", description: '旋转方向' },
    { name: 'loopRhythm', type: "'steady' | 'breath' | 'pingpong'", default: "'breath'", description: '循环节奏：匀速 / 呼吸 / 往返' },
    { name: 'loopPeriod', type: 'number', default: '16', description: '一次完整节奏循环的时长（秒）' },
    { name: 'loopDepth', type: 'number', default: '0.3', description: '呼吸模式的幅度 0 ~ 1' },
    { name: 'parallax', type: 'number', default: '0.5', description: '指针视差强度，0 = 关闭' },
    { name: 'pauseOnHover', type: 'boolean', default: 'false', description: '指针悬停时暂停自转' },
    { name: 'drag', type: 'boolean', default: 'true', description: '是否允许拖拽旋转' },
    { name: 'dragSensitivity', type: 'number', default: '0.32', description: '拖拽灵敏度（度/像素）' },
    { name: 'inertia', type: 'number', default: '0.7', description: '松手惯性强度 0 ~ 1' },
    { name: 'respectReducedMotion', type: 'boolean', default: 'true', description: '尊重系统「减少动态效果」偏好' },
    { name: 'perspective', type: 'number', default: '1200', description: '相机到球心距离（px），越小透视越强' },
    { name: 'radius', type: 'number', default: '420', description: '球体半径（px）' },
    { name: 'axisTilt', type: 'number', default: '-10', description: '球体绕 X 轴的固定倾角（度）' },
    { name: 'depthRange', type: 'number', default: '0.75', description: '景深参与渐变的深度带宽度 0 ~ 1' },
    { name: 'depthFade', type: 'number', default: '0.6', description: '最远处的不透明度损失 0 ~ 1' },
    { name: 'depthBlur', type: 'number', default: '0', description: '最远处虚化半径（px），0 = 关闭' },
    { name: 'distribution', type: "'fibonacci' | 'rings'", default: "'fibonacci'", description: '球面布点算法' },
    { name: 'imageWidth', type: 'number', default: '168', description: '单张图片宽度（px）' },
    { name: 'imageHeight', type: 'number', default: '118', description: '单张图片高度（px）' },
    { name: 'cornerRadius', type: 'number', default: '14', description: '图片圆角（px）' },
    { name: 'wheelZoom', type: 'boolean', default: 'true', description: '是否响应滚轮 / 触控板缩放' },
    { name: 'zoom', type: 'number', default: '1', description: '初始缩放倍数' },
    { name: 'minZoom', type: 'number', default: '0.6', description: '最小缩放倍数' },
    { name: 'maxZoom', type: 'number', default: '2.4', description: '最大缩放倍数' },
    { name: 'zoomSpeed', type: 'number', default: '1', description: '缩放灵敏度倍数' },
    { name: 'zoomSmooth', type: 'number', default: '0.12', description: '缩放平滑时间常数（秒）' },
    { name: 'zoomToCursor', type: 'boolean', default: 'true', description: '以光标为缩放中心，false 则以视图中心' },
    { name: 'texture', type: 'TextureId', default: "'none'", description: '图片质感预设' },
    { name: 'onSelect', type: '(item, index) => void', description: '点击卡片回调，拖拽误触会被过滤' },
    { name: 'onFps', type: '(fps: number) => void', description: '帧率回调，约每 500ms 一次' },
    { name: 'onZoomChange', type: '(zoom: number) => void', description: '缩放值变化回调，约每 120ms 一次' },
    { name: 'className', type: 'string', description: '追加样式类' },
    { name: 'style', type: 'CSSProperties', description: '追加内联样式' }
  ]
};
