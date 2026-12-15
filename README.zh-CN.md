# Soren UI

> 个人专属 React 组件库站点：组件预览 + 源码查看 + 一键复制。

[English](./README.md) · [仓库](https://github.com/SorenLorn/soren-ui) · [贡献指南](./CONTRIBUTING.md)

Soren UI 是一套自建组件库，并附带承载它的文档站点。所有组件都由本仓库手写实现，站点完全由
`src/library` 的目录结构驱动——新增组件后，侧栏、路由、示例区、API 表格、源码区与复制按钮都会
自动生效，无需改动任何清单文件。

## 功能

| | |
| --- | --- |
| **零配置注册** | 构建期用 `import.meta.glob` 扫描 `src/library/**`，放文件即出页面。 |
| **可运行示例** | `examples/` 下每个文件都是一个真实可运行的 ES 模块，在独立舞台中渲染。 |
| **源码查看** | 每个组件按文件生成 Tab（示例 → 组件 → 样式），支持 React / Vue 框架切换、语法高亮与用法片段定位。 |
| **一键复制** | 「复制用法」与源码区「复制」都会跟随当前所选框架（React TSX 或 Vue SFC）；React 下无状态示例复制 `import + JSX`，出现 hook 时复制整份文件。 |
| **API 表格** | `meta.js` 提供名称、描述、状态、`props` 与 `related`，渲染为带类型的属性表。 |
| **即时搜索** | `Ctrl / ⌘ + K` 按名称、分类或描述筛选组件。 |
| **深色优先** | 默认深色主题，可切换浅色；按 `D` / `T` 也可切换。 |
| **响应式外壳** | 固定导航栏、可折叠侧栏、移动端分类抽屉、文档目录锚点。 |

## 技术栈

| 层 | 选型 |
| --- | --- |
| 框架 | React 19 |
| 构建 | Vite 5（`@vitejs/plugin-react`） |
| 样式 | Tailwind CSS v4（`@tailwindcss/vite`）+ 手写 CSS 设计令牌 |
| 路由 | React Router DOM 6（SPA） |
| 主题 | `next-themes` + 轻量 `ColorModeProvider` 包装 |
| 图标 | `lucide-react` |
| WebGL | `ogl`（背景特效） |
| 字体 | Geist Sans / Geist Mono（通过 `geist` 包自托管） |

## 本地开发

环境要求：Node.js 18+ 与 npm。

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # 生产构建，产物在 dist/
npm run preview   # 本地预览生产构建
```

## 目录结构

```text
src/
  library/                      # 组件库本体，唯一内容源
    categories.js               # 分类显示名 / 描述 / 排序
    registry.js                 # 自动注册（import.meta.glob）
    popularity.js               # 首页展示顺序权重（usage，倒序）
    sources.js                  # 组件溯源登记：第三方来源与二次开发标识
    numbers.js                  # 组件编号登记：分类前缀 + 三位序号
    popular.js                  # 首页展示区使用的懒加载器
    usage.js                    # 提炼用法片段并生成复制文本
    _shared/                    # 跨组件共享模块（图片质感预设、液态玻璃实现），`_` 开头目录不参与注册
    buttons/button/             # <分类>/<组件>/
      Button.jsx                # 组件源码（源码区主文件）
      Button.css                # 可选，样式文件（源码区可切换）
      examples/basic.jsx        # 一个文件 = 一个示例 = 一段可复制的源码
      preview.jsx               # 首页缩略展示（只渲染组件本体）
      meta.js                   # 名称 / 描述 / 状态 / API（props）/ 相关组件
  site/                         # 站点外壳：导航、侧栏、搜索、文档页
    config.js                   # 品牌名、GitHub 地址、路由路径
    pages/                      # 首页 / 分类 / 组件 / 文档 / 工具 / 404
    doc/                        # DemoSection、SourcePanel、ApiTable、DocToc
  theme/color-mode.jsx          # 主题 Provider（默认深色）
  css/                          # 设计令牌（variables.css）+ 站点样式（soren.css）
  assets/                       # 字体、图标
public/
  leibox/                       # LeiBox 组件的压缩海报，用作首页缩略图
  posters/                      # 自建组件的静态缩略图
  media/                        # 被 Git 跟踪的运行时媒体：抽离的内联资源、spider-music 封面、upload-tile
```

## 组件目录说明

以下文件除第一项外均为可选。

| 文件 | 必需 | 作用 |
| --- | --- | --- |
| `<Name>.jsx` / `<Name>.tsx` | 是 | 组件源码，源码区第一个 Tab。 |
| `<Name>.css` | 否 | 样式文件，在源码区作为额外 Tab 出现。 |
| `<Name>.ts` | 否 | 组件依赖的纯 TypeScript 模块（如图片管线），在源码区作为独立 Tab 出现。 |
| `examples/*.jsx` | 否 | 可运行示例，文件名即示例标题，需要默认导出。 |
| `preview.jsx` | 否 | 首页展示区缩略图，只渲染组件本身。 |
| `meta.js` | 否 | 显示名称、描述、状态、`since`、`props`、`related`，缺省则用文件夹名推导。 |
| `demo.jsx` / `demo.tsx` | 否 | 无 `examples/` 时可选的演示模块。 |

以 `_` 或 `.` 开头的目录与文件不会被注册，适合放内部子组件和辅助函数。

### `meta.js` 结构

```js
export default {
  name: 'Button',
  description: '四种视觉变体、三种尺寸，支持图标、加载中与禁用状态。',
  icon: 'MousePointerClick', // lucide 图标名
  status: 'stable',          // 'stable' | 'beta' | 'deprecated'
  since: '2026-11',
  related: ['inputs/text-input'],
  // 可选：组件溯源，与 src/library/sources.js 逐项合并（meta 优先）
  source: { url: 'https://reactbits.dev/components/holo-card', derived: true },
  // 可选：在组件页渲染为「交互说明」区块
  notes: [{ title: '功能名', text: '呈现形式、触发条件与联动关系。' }],
  props: [
    {
      name: 'variant',
      type: "'primary' | 'secondary' | 'ghost' | 'outline'",
      default: "'primary'",
      description: '视觉变体'
    }
  ]
};
```

### 示例约定

```jsx
import Button from '../Button';

export default function ButtonBasic() {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
    </div>
  );
}
```

示例必须默认导出 React 组件，并把 JSX 放在 `return ( … )` 之间——这段区间就是源码区高亮的范围，
也是「复制用法」提取的内容。

## 组件溯源

部分组件来自 [React Bits](https://reactbits.dev/get-started/index) 或 [LeiBox](https://leibox.pantoria.cn/)，
或在其基础上二次开发，组件页右上角会给出溯源入口。

- 统一登记在 `src/library/sources.js`，key 为 `<分类 slug>/<组件 slug>`，字段：
  `name`（来源名，默认 React Bits；LeiBox 组件写 `LeiBox`）、`url`（来源页，必须是 http / https）、
  `derived`（是否二次开发）、`note`（可选，进入悬浮提示）。
- 单个组件也可在 `meta.js` 里写 `source` 覆盖：两者逐项合并，`meta.source` 优先，便于个别组件换链接或补说明。
- 仅登记过的组件会在示例舞台右上角渲染胶囊链接（`src/site/doc/ProvenanceLink.jsx`）；
  未登记即视为自有组件，不显示任何来源标识。
- 链接固定 `target="_blank"` + `rel="noopener noreferrer"`，可见文本写明「来源 · 二次开发 / 源自」，
  `title` / `aria-label` 会补全「在新标签页查看来源页」，键盘可聚焦、点击区域不小于 26px。

## LeiBox 组件导入

来自 [LeiBox](https://leibox.pantoria.cn/) 的 98 个组件沿用 `<分类>/<组件>/` 目录规范，
并在 `sources.js` 中登记 `name: 'LeiBox'` 与各自的文档页地址。

- 每个目录保留上游发布的文件：`<Name>.tsx`、`<Name>Engine.js`、`<Name>Engine.d.ts`；engine 挂载到 Shadow DOM
  舞台，组件自身即自包含。共享的 `motion-runtime.ts` 统一放在 `src/library/_shared/motion-runtime.ts`，
  不再在每个目录重复 76 份。
- 引擎内嵌的大段 base64 资源（专辑封面、人像、字体等）已抽离到 `public/media/inline/` 并以 URL 引用，
  JS chunk 只保留逻辑，不再解析数 MB 的 base64。
- `examples/basic.tsx` 会给组件套一个 `Stage`：桌面端按 1200px 设计稿布好再等比缩到容器宽度，
  窄视口则退回真实宽度，避免固定像素画布被挤压。
- 22 个液态玻璃组件共用 `src/library/_shared/liquid-glass/` 一份实现，组件目录只保留
  `Entry.tsx`、`meta.js` 与 `examples/basic.tsx`。
- 首页与分类页缩略图使用 `public/leibox/<slug>.webp` 压缩海报，避免同时挂载几十个 Canvas / WebGL；
  详情页仍然运行真实组件。
- `motion-runtime.ts` 在 `registry.js` 的 `SKIP_FILES` 中跳过，不重复进入源码区。
- 两个包（`otp-verification`、`share-invite`）引用了上游未随包发布的内部模块，另有十个页面级特效
  （`ascii-object`、`asciify`、`frost`、`glass`、`glass-object`、`glyph-rain`、`liquid-object`、
  `orbit-not-found`、`particle-object`、`particle-scroll`）没有独立的 React 源码包，因此未导入。
- 新增依赖：`gsap`、`three`、`@base-ui/react`、`@ui-sdk/react`、`@hugeicons/*`、`@radix-ui/react-slider`、
  `@fortawesome/*`、`border-beam`、`bot-avatars`、`thinking-orbs`、`voice-glow`、`metal-fx`、
  `react-circular-progressbar`、`clsx`、`tailwind-merge`；npm 别名把 `deep-agent-base-ui` 指向 `@base-ui/react`、
  `deep-agent-lucide` 指向 `lucide-react`、`hanging-gallery-three` 指向 `three`。


## 组件编号

每个组件都有稳定且唯一的编号：**分类前缀 + 三位序号**，例如 `CRD-008`。唯一来源是
`src/library/numbers.js`；编号会显示在组件页标题、分类卡片、侧栏、搜索结果、相关组件与上下篇导航中。

- 前缀固定为 SCG、BTN、CRD、INP、BGD、GAL、OVL、FBK、TRN、TXT、EFX、EDT；每个分类独立占用 `001–999`，
  跨分类不会冲突。
- 初始编号按分类内显示名排序；之后只追加：新增组件取该分类下一个空号，**不重排、不复用**；
  删除组件后编号作废并保留空位。
- 改名或迁移目录不影响编号；新增分类时先在 `NUMBER_PREFIX` 补一个 3 字母前缀，再从 001 起编号。
- `npm run check:numbers` 会按磁盘目录校验覆盖、重复、前缀格式与 `001–999` 范围；开发态注册表也会在编号
  缺失或重复时给出警告。

## 性能

生产构建的目标与实测（1440×1000、Chrome、软件渲染）：

| 指标 | 目标 | 当前 |
| --- | --- | --- |
| 首屏 JS | < 500 KB（原始）/ < 150 KB（gzip） | 约 443 KB / 134 KB |
| FCP / LCP | < 500 ms / < 1 s | 约 210 ms / 390 ms |
| 首屏主线程长任务 | 无超过 100 ms 的任务 | 最长约 58 ms |
| 源码展开 / 切 Tab | 无节流下 < 100 ms | 约 21 ms / 35 ms（4× CPU：约 70 ms / 100–170 ms） |
| 路由切换首帧 | < 100 ms | 约 15–30 ms；示例就绪约 0.36 s |

实现方式：

- **源码按需加载**：组件源码、示例源码与 Vue SFC（`VUE_SOURCES`）都使用惰性 `?raw` glob，不再把任何文件
  塞进首屏；`SourcePanel` 选中文件时才加载并写入 `WeakMap` 缓存，悬停 / 空闲时预取；`CodeBlock` 用
  `useDeferredValue` 分词，并保留最近 24 份文件的行缓存（LRU）；用法片段只在复制或高亮时计算。
  源码区右上角可在 React 与 Vue 间切换，文件 Tab、代码与复制内容同步更新且不刷新页面。
- **全静态缩略图**：所有组件都有 `meta.poster`（LeiBox 海报或自建组件生成的静态图），列表页完全不启动
  Canvas / WebGL；图片 `loading="lazy"`、`decoding="async"`，首行 `fetchPriority="high"`。
- **视口内才挂载实时预览**：没有海报的组件靠近视口才加载，并推迟到 `requestIdleCallback`，让路由首帧先绘制。
- **意图预取**：悬停 / 聚焦卡片、侧栏、搜索结果、相关组件时预热目标示例模块；路由切换回到顶部并播放
  160 ms 的纯合成器淡入。
- **更轻的产物**：引擎内嵌 base64 资源抽成 `public/media/inline/` 静态文件，删除无用的 `preview.*`，
  共享 `motion-runtime.ts` 只保留一份，并移除 `public/` 中约 340MB 的上游演示媒体，生产构建保持轻量。
- 展示卡使用 `content-visibility: auto` 跳过视口外的布局与绘制；移除了失效的硬编码字体 preload
  （`fonts.css` 已由 Vite 生成带哈希的字体地址）。

## 可访问性与健壮性

- 路由级与示例级 `ErrorBoundary` 会捕获 chunk 加载 / 渲染异常，提供重试与刷新，单个演示失败不再拖垮整页。
- 搜索弹窗采用带标签的 `combobox` + `listbox`，提供 `aria-activedescendant`、结果数量 `aria-live` 播报、Tab 焦点陷阱，
  关闭后焦点回到触发按钮。
- 「跳到主要内容」链接是页面第一个可聚焦元素；客户端路由切换后把焦点交给新页面的 `<h1>`（`tabindex="-1"`），
  便于读屏用户感知页面变化。
- 窄屏下每个演示提供「放大演示」开关与提示，舞台放大后在内部滚动，既不会溢出页面，也不会重复挂载引擎。

## 新增组件

1. 新建目录 `src/library/<分类>/<组件>/`，例如 `src/library/buttons/button/`。
2. 放入组件源码（可选样式文件），源码区 Tab 会按文件名自动生成。
3. 在 `examples/` 下为每个文件放一个可运行示例，一个文件即一个示例与一段源码。
4. 用 `meta.js` 覆盖显示名称、描述、API 表格与相关组件；补上 `poster: '/posters/<slug>.webp'`（或 `/leibox/...`），
   让列表页保持纯图片渲染。
5. （可选）在 `src/library/popularity.js` 补一条权重，让组件出现在首页展示区；只有不提供 poster 时才需要 `preview.jsx`。
6. 在 `src/library/numbers.js` 取该分类下一个空号登记编号。
7. 运行 `npm run generate:vue` 生成 Vue 文件（LeiBox 组件会抓取上游 Vue SFC，自建组件回退为通用包装或占位）。
8. 运行 `npm run verify`（编号校验 + 资源校验 + Vue 校验 + lint + 测试 + 生产构建）。

其余无需登记：侧栏、路由、示例区、API 表格、源码区与复制按钮都会自动生效。

## 新增分类

1. 在 `src/library/` 下建一个同名文件夹，例如 `src/library/toggles/`。
2. 其中的组件会被自动发现，分类名由文件夹名推导。
3. 要指定显示名、描述与排序，在 `src/library/categories.js` 的 `CATEGORY_META` 里加一条：

```js
export const CATEGORY_META = [
  { slug: 'buttons', name: 'Buttons', description: 'Actions and triggers.' }
];
```

未登记的分类同样会出现，排在已登记分类之后。

## 路由

| 路径 | 页面 |
| --- | --- |
| `/` | 首页：Hero、分类概览、热门组件展示区 |
| `/c` | 重定向到第一个分类 |
| `/c/:category` | 分类索引页 |
| `/c/:category/:component` | 组件详情页：示例、API、源码、相关组件 |
| `/docs` | 站内文档（目录约定） |
| `/tools` | 工具区（预留） |
| `*` | 404 |

深链：`#code=<file>` 打开源码区并定位文件，`?example=<slug>` 选中某个示例。

## 快捷键

| 快捷键 | 行为 |
| --- | --- |
| `Ctrl` / `⌘` + `K` | 打开 / 关闭组件搜索 |
| `D` / `T` | 切换深色 / 浅色主题 |
| `↑` `↓` `Enter` `Esc` | 搜索面板中选择与关闭 |

## 主题

主题通过 `<html>` 上的 `data-theme` 属性（`dark` / `light`）生效，并持久化在 `localStorage` 的
`soren-ui-theme` 键下。设计令牌集中在 `src/css/variables.css`，修改 `--bg-body`、`--bg-card`、
`--color-primary`、圆角或阴影即可整体换肤。

```css
:root {
  --bg-body: #0f0f0f;
  --bg-card: #1a1a1a;
  --color-primary: #7c5cff;
  --radius-md: 10px;
}
```

`index.html` 里有一段内联脚本，在首屏渲染前应用已保存的主题，避免闪白。

## 部署

`npm run build` 产出静态 SPA 到 `dist/`，可交由任意静态托管。仓库内附带 Cloudflare Workers
静态资源配置（`wrangler.jsonc`），以 SPA 回退方式提供 `dist/`：

```bash
npm run build
npx wrangler deploy
```

由于路由在客户端，托管方需要把未知路径重写到 `index.html`。

## 命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器（端口 5173，带 HMR） |
| `npm run generate:sitemap` | 重新生成 `public/sitemap.xml` 并更新 `robots.txt` 中的 Sitemap 行 |
| `npm run build` | 生产构建到 `dist/`（会先执行 `generate:sitemap`） |
| `npm run preview` | 本地预览生产构建 |
| `npm run generate:vue` | 为组件生成 `vue/<Name>.vue` 与 `vue/basic.vue`（LeiBox 组件会联网抓取上游 Vue SFC） |
| `npm run lint` | 对自有站点代码、注册表工具、测试与脚本运行 ESLint |
| `npm test` | 用 Node 内置测试运行器验证纯函数 |
| `npm run check:numbers` | 校验组件编号的覆盖、重复与前缀格式 |
| `npm run check:assets` | 校验 `/media`、`/leibox`、`/posters` 等站内资源引用在 `public/` 下都存在 |
| `npm run check:vue` | 校验每个组件都有组件 SFC 与 `vue/basic.vue` 示例 |
| `npm run verify` | 依次运行所有校验、lint、测试与生产构建 |

CI（`.github/workflows/ci.yml`）会在推送到 `main` 和 Pull Request 时执行 `npm run verify`。vendor 代码拆为
`vendor-react`、`vendor-router`、`vendor-icons` 三个 chunk，便于长期缓存。

## 部署与 SEO

部署域名写在 `SITE.siteUrl`（`src/site/config.js`）或通过 `SITE_URL` 环境变量覆盖；它用于 canonical、
Open Graph / Twitter 标签与 `sitemap.xml`。默认值是占位地址 `https://soren-ui.example.com`，部署前请替换。
`usePageMeta` 在浏览器里更新各路由的元数据，`index.html` 保留静态兜底标签供不执行 JS 的抓取器读取。

## 组件一览

| 分类 | 组件 | 说明 |
| --- | --- | --- |
| Segmented Controls | `Segmented Control` | 带滑动高亮块的分段切换控件，支持受控 / 非受控、三种尺寸与占满宽度 |
| Segmented Controls | `Category` | iOS 风格毛玻璃分段控件，等分滑块、方向键切换、深浅色自适应 |
| Buttons | `Button` | 四种变体、三种尺寸，支持图标、加载中与禁用状态 |
| Buttons | `Icon Button` | 纯图标按钮，强制 label 保证无障碍名称，支持三种变体 |
| Buttons | `Generate Button` | 深色胶囊按钮：悬停转紫色渐变，点击从落点扩散波纹，可开 WebAudio 合成音效 |
| Buttons | `Jelly Button` | 毛玻璃果冻胶囊：悬停微放大，按下玻璃与文字分别压扁回弹，需要彩色背景 |
| Buttons | `Radial Button` | 径向展开按钮：中心钮绽放四片花瓣入口，带指针磁吸、悬停推开与键盘开合 |
| Cards | `Card` | 内容卡片容器，支持媒体区、标题、描述、页脚与可选 hover 抬升效果 |
| Cards | `Metric Card` | 指标卡片：主数值 + 单位 + 环比涨跌徽标，TSX + Tailwind 实现 |
| Cards | `Holo Card` | WebGL 全息镭射卡：12 种闪光花纹、指针倾斜、双面翻转与静态降级，另带换图 / 调光交互台 |
| Cards | `Wisteria Folder` | 紫藤文件夹：夜色玻璃面板 + 程序化花序，扇形文件卡、拖入加文件、长按起风 |
| Inputs | `Text Input` | 带标签、提示与错误状态的单行输入框，支持前后缀图标与三种尺寸 |
| Inputs | `Emit Speed Control` | 出雾速度面板：4 档预设 + 连续滑杆，读数、节奏脉冲与打点音效反馈 |
| Inputs | `Media Dock` | 受控媒体库面板：缩略图网格超出容量自动轮播，支持上传 / 删除 / 清空 |
| Inputs | `Image Uploader` | 受控底图设置面板：点击 / 拖拽换图、尺寸滑杆与一键恢复默认 |
| Backgrounds | `Smoke Field` | WebGL 体积烟雾：流体求解 + 近远双层视差，光标搅动与出雾速度可调 |
| Backgrounds | `Galaxy` | 纯 WebGL2 星野：多层星点、闪烁与鼠标斥力，含入场动画与静态降级 |
| Backgrounds | `Micro Slats` | 全息百叶窗：数千条灯条按噪声场起伏倾斜，4 套预设并响应光标 |
| Backgrounds | `Halftone Reveal` | WebGL 半调印刷：网点 / 线条，单色 / 双色 / CMYK 分色，光标显现并留存轨迹 |
| Galleries | `Drift Wall` | 无限透视图片墙：奇偶列反向漂移、悬停抬起，1:1 拖拽带回弹惯性 |
| Galleries | `Sphere Gallery` | 3D 球面画廊：斐波那契布点、景深淡出/虚化、呼吸自转、拖拽与滚轮缩放 |

## 参与贡献

欢迎提交问题、修复与组件改进，详见 [CONTRIBUTING.md](./CONTRIBUTING.md)。新增组件请遵循上述目录约定，
并确保 `npm run build` 通过。

## 许可证

本项目采用 MIT + Commons Clause 协议，完整条款见 [LICENSE.md](./LICENSE.md)。
