export default {
  name: 'Drift Wall',
  description: '无限纵向漂移的 3D 透视图片墙：奇偶列反向流动、悬停抬起，支持 1:1 跟手纵向拖拽与松手惯性。',
  poster: '/posters/drift-wall.webp',
  icon: 'Images',
  status: 'stable',
  since: '2026-11',
  related: ['galleries/sphere-gallery', 'backgrounds/galaxy'],
  notes: [
    {
      title: '拖拽模型',
      text: '按住并纵向拖动时，自动漂移会在约 160ms 内平滑归零；松手后按指数衰减滑行（τ = 0.24 + dragInertia × 0.85），速度低于 4px/s 后从 0 平滑回到自动漂移。dragSensitivity = 1 时指针移动多少、内容就移动多少。'
    },
    {
      title: '无限与边界',
      text: '每列内容复制若干份并按该列 copyHeight 取模，因此可以无限拖、无限滚，没有撞底；横向位移被忽略，避免与页面滚动/返回手势冲突；单次松手速度限制在 ±3200px/s。'
    },
    {
      title: '性能与命中',
      text: '拖拽只写 transform 且放入单个 rAF 循环，pointermove 期间不 setState、不读布局；悬停抬起完全交给 CSS :hover。位移超过 4px 时会抑制紧随其后的 click，避免误触图块链接。'
    },
    {
      title: '图片质感',
      text: 'texture 使用 filter 链与叠加色实现调色，预设来自共享模块 _shared/texture.ts（none / dark / bright / cinematic / fuji / kodak / sony / mono），不逐张处理像素，切换不触发重排。'
    }
  ],
  props: [
    { name: 'items', type: 'DriftWallItem[]', description: '{ image, title?, href? } 列表，默认 15 张远程占位图' },
    { name: 'columns', type: 'number', default: '5', description: '列数' },
    { name: 'tileWidth', type: 'number', default: '200', description: '单个图块宽度（px）' },
    { name: 'tileHeight', type: 'number', default: '132', description: '单个图块高度（px）' },
    { name: 'gap', type: 'number', description: '列内图块间距（px）' },
    { name: 'radius', type: 'number', description: '图块圆角（px）' },
    { name: 'tilt', type: 'number', default: '16', description: '墙面绕 Y 轴倾斜角度（度）' },
    { name: 'turn', type: 'number', description: '整体绕 Y 轴旋转（度）' },
    { name: 'roll', type: 'number', description: '整体绕 Z 轴旋转（度）' },
    { name: 'perspective', type: 'number', description: '透视距离（px），越小透视越强' },
    { name: 'depth', type: 'number', description: '列与列之间的景深错位' },
    { name: 'speed', type: 'number', default: '42', description: '自动漂移速度（px/s）' },
    { name: 'direction', type: "'up' | 'down'", default: "'up'", description: '漂移方向' },
    { name: 'variance', type: 'number', description: '各列速度差异幅度' },
    { name: 'parallax', type: 'number', description: '指针视差强度' },
    { name: 'pauseOnHover', type: 'boolean', default: 'false', description: '悬停时暂停自动漂移' },
    { name: 'drag', type: 'boolean', default: 'true', description: '是否允许纵向拖拽' },
    { name: 'dragSensitivity', type: 'number', default: '1', description: '拖拽灵敏度，1 = 1:1 跟手' },
    { name: 'dragInertia', type: 'number', default: '0.65', description: '松手惯性强度 0 ~ 1' },
    { name: 'dragMaxVelocity', type: 'number', default: '3200', description: '惯性初速度上限（px/s）' },
    { name: 'lift', type: 'number', default: '64', description: '悬停时图块抬起距离' },
    { name: 'fade', type: 'number', default: '0.6', description: '上下边缘淡出强度 0 ~ 0.95' },
    { name: 'dim', type: 'number', description: '整体压暗系数' },
    { name: 'grayscale', type: 'boolean', default: 'false', description: '是否整体灰度' },
    { name: 'overlayColor', type: 'string', description: '叠加色，用于统一画面色调' },
    { name: 'texture', type: 'TextureId', default: "'none'", description: '图片质感预设' },
    { name: 'className', type: 'string', description: '追加样式类' },
    { name: 'style', type: 'CSSProperties', description: '追加内联样式' }
  ]
};
