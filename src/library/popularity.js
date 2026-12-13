/**
 * 首页展示顺序（可选数据源）
 *
 * key   = `<分类 slug>/<组件 slug>`
 * usage = 排序权重，越大越靠前；只用于排序，不在界面上展示
 *
 * 未登记的组件不会出现在首页展示区，补齐一条即可。
 */
export const POPULARITY = {
  'buttons/button': { usage: 2480 },
  'segmented-controls/segmented-control': { usage: 1320 },
  'cards/holo-card': { usage: 1180 },
  'inputs/text-input': { usage: 960 },
  'buttons/generate-button': { usage: 950 },
  'buttons/jelly-button': { usage: 930 },
  'buttons/radial-button': { usage: 910 },
  'cards/wisteria': { usage: 900 },
  'cards/metric-card': { usage: 880 },
  'buttons/icon-button': { usage: 860 },
  'segmented-controls/category': { usage: 820 },
  // LeiBox 导入组件：首页只精选 12 个，其余在分类页浏览
  'cards/glass-folder': { usage: 1150 },
  'buttons/liquid-glass-button': { usage: 1090 },
  'galleries/album-cover-tunnel': { usage: 1030 },
  'cards/belief-card-deck': { usage: 990 },
  'backgrounds/aurora-christmas-tree': { usage: 970 },
  'text/selection-flower': { usage: 940 },
  'feedback/thinking-orbs': { usage: 920 },
  'inputs/deep-agent-composer': { usage: 890 },
  'overlays/liquid-glass-menu': { usage: 870 },
  'cards/optical-glass-cards': { usage: 850 },
  'effects/liquid-metal': { usage: 830 },
  'editing/bounding-box-resize': { usage: 810 },
  'backgrounds/smoke-field': { usage: 780 },
  'cards/card': { usage: 740 },
  'backgrounds/galaxy': { usage: 730 },
  'backgrounds/micro-slats': { usage: 700 },
  'backgrounds/halftone-reveal': { usage: 680 },
  'galleries/drift-wall': { usage: 660 },
  'inputs/emit-speed-control': { usage: 640 },
  'galleries/sphere-gallery': { usage: 610 },
  'inputs/media-dock': { usage: 560 },
  'inputs/image-uploader': { usage: 540 }
};
