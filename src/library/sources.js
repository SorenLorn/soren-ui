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
  },
  // >>> LEIBOX 自动生成（脚本生成，勿手改）
  'backgrounds/ascii-sharks': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/ascii-sharks',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'backgrounds/aurora-christmas-tree': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/aurora-christmas-tree',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'backgrounds/blue-fluted-glass': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/blue-fluted-glass',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'backgrounds/cosmic-panels': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/cosmic-panels',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'backgrounds/dot-matrix-trio': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/dot-matrix-trio',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'backgrounds/glass-ripple-onboarding': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/glass-ripple-onboarding',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'backgrounds/matcha-powder-reveal': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/matcha-powder-reveal',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'backgrounds/particle-texture-trio': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/particle-texture-trio',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'buttons/liquid-call-cta': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-call-cta',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'buttons/liquid-glass-action-button': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-action-button',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'buttons/liquid-glass-badge': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-badge',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'buttons/liquid-glass-button': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-button',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'buttons/liquid-glass-button-group': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-button-group',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'buttons/liquid-glass-slide-to-confirm': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-slide-to-confirm',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'buttons/tactile-push-button': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/tactile-push-button',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/ai-brand-cover-cards': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/ai-brand-cover-cards',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/belief-card-deck': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/belief-card-deck',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/brand-line-cards': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/brand-line-cards',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/brand-poster-cards': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/brand-poster-cards',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/collection-layout-morph': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/collection-layout-morph',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/glass-badge-upgrade': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/glass-badge-upgrade',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/glass-folder': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/glass-folder',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/gradient-cover-wall': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/gradient-cover-wall',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/hammerhead-chart': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/hammerhead-chart',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/image-dust-disintegration': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/image-dust-disintegration',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/liquid-glass-card': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-card',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/optical-glass-cards': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/optical-glass-cards',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/perforated-stamp-cards': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/perforated-stamp-cards',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/shader-flood': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/shader-flood',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/spider-music-player': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/spider-music-player',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'cards/stacked-metadata': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/stacked-metadata',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'editing/bounding-box-resize': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/bounding-box-resize',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'editing/elastic-panel-resize': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/elastic-panel-resize',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'editing/multi-cursor-builder': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/multi-cursor-builder',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'editing/retro-computer-cord': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/retro-computer-cord',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'editing/velocity-drag': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/velocity-drag',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'effects/border-beam': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/border-beam',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'effects/liquid-metal': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-metal',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'feedback/ai-generating': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/ai-generating',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'feedback/bot-avatars': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/bot-avatars',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'feedback/dot-status': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/dot-status',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'feedback/thinking-orb': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/thinking-orb',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'feedback/thinking-orbs': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/thinking-orbs',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'feedback/thinking-particles': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/thinking-particles',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'feedback/transfer-glow': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/transfer-glow',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'feedback/voice-glow': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/voice-glow',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/album-cover-tunnel': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/album-cover-tunnel',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/card-swap': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/card-swap',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/deadwax-vinyl-shelf': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/deadwax-vinyl-shelf',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/elemental-card-carousel': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/elemental-card-carousel',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/gradient-ring-cards': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/gradient-ring-cards',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/hanging-art-gallery': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/hanging-art-gallery',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/image-accordion': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/image-accordion',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/image-compare': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/image-compare',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/ink-spread-carousel': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/ink-spread-carousel',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'galleries/model-ring-lookbook': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/model-ring-lookbook',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/deep-agent-composer': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/deep-agent-composer',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/focus-switch': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/focus-switch',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/galaxy-effort-slider': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/galaxy-effort-slider',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/liquid-glass-checkbox': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-checkbox',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/liquid-glass-date-reel': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-date-reel',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/liquid-glass-input': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-input',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/liquid-glass-search': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-search',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/liquid-glass-select': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-select',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/liquid-glass-slider': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-slider',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/liquid-glass-switch': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-switch',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/pixel-toggle': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/pixel-toggle',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/reasoning-effort-slider': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/reasoning-effort-slider',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/upload-tile': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/upload-tile',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'inputs/window-shade-theme': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/window-shade-theme',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/blister-dropdown': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/blister-dropdown',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/bouncy-access': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/bouncy-access',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/fluid-tooltip': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/fluid-tooltip',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/folded-emoji-scroll': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/folded-emoji-scroll',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/genie-menu': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/genie-menu',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/glass-tab-menu': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/glass-tab-menu',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/knoll-morph-menu': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/knoll-morph-menu',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/liquid-glass-accordion': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-accordion',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/liquid-glass-dialog': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-dialog',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/liquid-glass-dropdown-menu': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-dropdown-menu',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/liquid-glass-menu': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-menu',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/liquid-glass-navigation': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-navigation',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/liquid-glass-popover': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-popover',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/liquid-glass-toast': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-toast',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/metaball-menu': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/metaball-menu',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/sailing-toc': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/sailing-toc',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/soft-action-wheel': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/soft-action-wheel',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/staggered-radial-menu': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/staggered-radial-menu',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'overlays/status-picker': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/status-picker',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'segmented-controls/liquid-glass-tabs': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-tabs',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'text/inline-text-morph': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/inline-text-morph',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'text/notes-text-color': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/notes-text-color',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'text/selection-flower': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/selection-flower',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'transitions/account-burn': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/account-burn',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'transitions/crumpled-paper': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/crumpled-paper',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'transitions/distortion-waves': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/distortion-waves',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'transitions/liquid-glass-sweep': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-sweep',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  'transitions/liquid-glass-theme-toggle': {
    name: 'LeiBox',
    url: 'https://leibox.pantoria.cn/docs/animations/liquid-glass-theme-toggle',
    derived: false,
    note: '来源与许可以 LeiBox 条目为准。'
  },
  // <<< LEIBOX
};

/** 来源名缺省值，避免每条记录重复写 name */
export const DEFAULT_SOURCE_NAME = 'React Bits';
