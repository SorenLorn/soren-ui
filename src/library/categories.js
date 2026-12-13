/**
 * 分类配置（唯一需要手动维护的地方）
 *
 * 新增分类：在 src/library/ 下建一个同名文件夹，然后在这里加一条记录。
 * 不在这里登记的分类也会被自动发现，名称由文件夹名推导，排在最后。
 */
export const CATEGORY_META = [
  {
    slug: 'segmented-controls',
    name: 'Segmented Controls',
    description: '切换视图、过滤列表用的分段控件。'
  },
  {
    slug: 'buttons',
    name: 'Buttons',
    description: '各类按钮与触发动作的基础控件。'
  },
  {
    slug: 'cards',
    name: 'Cards',
    description: '承载内容的卡片容器。'
  },
  {
    slug: 'inputs',
    name: 'Inputs',
    description: '表单输入与基础字段控件。'
  },
  {
    slug: 'backgrounds',
    name: 'Backgrounds',
    description: '全屏背景与氛围特效，WebGL 实时渲染。'
  },
  {
    slug: 'galleries',
    name: 'Galleries',
    description: '图片墙与画廊：透视排列、球面布点与手势交互。'
  },
  {
    slug: 'overlays',
    name: 'Overlays',
    description: '菜单、浮层、对话框与通知的展开收起。'
  },
  {
    slug: 'feedback',
    name: 'Feedback',
    description: '加载、思考与语音等状态反馈动效。'
  },
  {
    slug: 'transitions',
    name: 'Transitions',
    description: '页面与视图之间的揭示、燃烧与形变转场。'
  },
  {
    slug: 'text',
    name: 'Text',
    description: '选区、词组与文字样式的交互效果。'
  },
  {
    slug: 'effects',
    name: 'Effects',
    description: '描边、金属与透镜类叠加效果。'
  },
  {
    slug: 'editing',
    name: 'Editing',
    description: '拖拽、缩放与画布编辑类工具。'
  }
];
