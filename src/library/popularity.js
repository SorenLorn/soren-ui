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
