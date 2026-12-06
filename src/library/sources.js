/**
 * 组件溯源登记表（第三方来源 / 二次开发说明）
 *
 * key = `<分类 slug>/<组件 slug>`
 *
 * 只有登记在这里（或在组件 meta.js 里写了 source）的组件，详情页右上角才会出现溯源入口；
 * 未登记的组件视为自有组件，不展示任何来源标识。
 *
 * 字段：
 *   name    {string}  来源站点 / 项目名，默认 'React Bits'
 *   url     {string}  来源页地址，必须是 http / https，点击在新标签页打开
 *   derived {boolean} 是否二次开发：true 显示「二次开发」标识，false 显示「源自」
 *   note    {string}  可选补充说明，会拼进悬浮提示
 *
 * 单组件覆盖：组件目录下的 meta.js 也可以写 source 字段，与这里的配置逐项合并（meta 优先），
 * 用于某个组件需要换链接或额外说明的场景。
 */
export const SOURCES = {
  'buttons/yellow-robin': {
    name: 'Uiverse',
    url: 'https://uiverse.io/felipesntr/yellow-robin-29',
    derived: true,
    note: '二次开发：补齐尺寸、变体、加载 / 成功状态、指针高光、水波纹与减少动效支持。'
  },
  'backgrounds/galaxy': {
    name: 'React Bits',
    url: 'https://reactbits.dev/backgrounds/galaxy',
    derived: true
  },
  'backgrounds/micro-slats': {
    name: 'React Bits',
    url: 'https://reactbits.dev/backgrounds/micro-slats',
    derived: true
  },
  'backgrounds/halftone-reveal': {
    name: 'React Bits',
    url: 'https://reactbits.dev/animations/halftone-reveal',
    derived: true
  },
  'galleries/drift-wall': {
    name: 'React Bits',
    url: 'https://reactbits.dev/components/drift-wall',
    derived: true
  },
  'cards/holo-card': {
    name: 'React Bits',
    url: 'https://reactbits.dev/components/holo-card',
    derived: true
  }
};

/** 来源名缺省值，避免每条记录重复写 name */
export const DEFAULT_SOURCE_NAME = 'React Bits';
