import { SITE } from '../config';
import usePageMeta from '../usePageMeta';
import { categories } from '../../library/registry';

export default function DocsPage() {
  usePageMeta({ title: `Docs · ${SITE.name}`, description: `${SITE.name} 目录约定与扩展方式` });

  return (
    <div className="sn-docpage">
      <div className="sn-content">
          <header className="sn-head">
            <p className="sn-eyebrow">Docs</p>
            <h1 className="sn-title">{SITE.name} 使用说明</h1>
            <p className="sn-desc">组件按目录约定自动注册；部分来自 React Bits / LeiBox，组件页右上角保留溯源入口。</p>
          </header>

          <section className="sd-section">
            <h2 className="sd-h2">目录约定</h2>
            <pre className="sd-code">{`src/library/
  <category>/                # 分类，如 buttons
    <component>/             # 组件，如 button
      Button.jsx             # 组件源码（源码区主文件，也支持 .tsx）
      Button.css             # 可选，样式一并进入源码区
      helpers.ts             # 可选，组件依赖的纯 TS 模块（同样进入源码区）
      examples/
        basic.jsx            # 一个文件 = 一个示例 = 一段可复制源码
      preview.jsx            # 可选，首页缩略展示（只渲染组件本体）
      meta.js                # 可选，{ name, description, status, props, related }`}</pre>
            <p className="sd-p">
              站点用 <code className="sd-inline-code">import.meta.glob</code> 自动扫描{' '}
              <code className="sd-inline-code">src/library</code>，新增文件后无需改动任何路由或清单。
            </p>
          </section>

          <section className="sd-section">
            <h2 className="sd-h2">新增组件</h2>
            <ul className="sd-list">
              <li>
                在对应分类目录下新建组件文件夹，例如 <code className="sd-inline-code">src/library/buttons/button</code>。
              </li>
              <li>放入组件源码与样式文件，源码区的文件 Tab 会自动按文件名生成切换。</li>
              <li>
                在 <code className="sd-inline-code">examples/</code> 下每个文件放一个可运行示例（默认导出），JSX 用{' '}
                <code className="sd-inline-code">return ( … )</code> 包裹；文件名即示例标题与源码文件名。
              </li>
              <li>
                示例卡「源码」会定位到对应文件并高亮 <code className="sd-inline-code">return ( … )</code> 之间的用法片段；
                「复制用法」在示例无本地状态时复制「import + 片段」，出现 hook（内置或自定义）时复制整份文件以保证可运行。
                源码区默认展开，右上角的 React / Vue 图标切换控件可随时切换格式：Vue 模式下 Tab、代码与复制内容都会更新为
                <code className="sd-inline-code">vue/*.vue</code>，面板保持展开。
              </li>
              <li>
                用 <code className="sd-inline-code">meta.js</code> 覆盖显示名称、描述、状态与 API 表格数据（
                <code className="sd-inline-code">props</code>），不写则用文件夹名推导；建议补上{' '}
                <code className="sd-inline-code">poster</code> 静态图，让列表页保持纯图片渲染。
              </li>
              <li>
                想让它出现在首页展示区，在 <code className="sd-inline-code">src/library/popularity.js</code> 里补一条{' '}
                <code className="sd-inline-code">usage</code>（决定首页排序）；没有 poster 时才需要{' '}
                <code className="sd-inline-code">preview.jsx</code>。
              </li>
              <li>
                在 <code className="sd-inline-code">src/library/numbers.js</code> 里取该分类下一个空号登记编号，运行{' '}
                <code className="sd-inline-code">npm run generate:vue</code> 生成 Vue 文件，再运行{' '}
                <code className="sd-inline-code">npm run verify</code>（编号 + 资源 + Vue + lint + 测试 + 构建）。
              </li>
            </ul>
          </section>

          <section className="sd-section">
            <h2 className="sd-h2">新增分类</h2>
            <p className="sd-p">
              在 <code className="sd-inline-code">src/library</code> 下建同名文件夹，就会自动成为新分类；如果想指定显示名、描述和排序，
              在 <code className="sd-inline-code">src/library/categories.js</code> 的{' '}
              <code className="sd-inline-code">CATEGORY_META</code> 里加一条。
            </p>
            <p className="sd-p">
              当前分类：
              {categories.map(category => (
                <span key={category.slug} className="sd-inline-code" style={{ marginRight: 6 }}>
                  {category.name}
                </span>
              ))}
            </p>
          </section>

          <section className="sd-section">
            <h2 className="sd-h2">组件编号</h2>
            <p className="sd-p">
              每个组件都有唯一编号：<span className="sd-inline-code">分类前缀 + 三位序号</span>，例如{' '}
              <span className="sd-inline-code">CRD-008</span>。编号集中登记在{' '}
              <code className="sd-inline-code">src/library/numbers.js</code>，详情页标题、分类卡片、侧栏与搜索结果都会标注。
            </p>
            <ul className="sd-list">
              <li>
                前缀按分类固定：SCG / BTN / CRD / INP / BGD / GAL / OVL / FBK / TRN / TXT / EFX / EDT，每个分类独立占用
                001–999，互不冲突。
              </li>
              <li>
                初始编号按分类内显示名排序；之后只追加——新增组件取该分类下一个空号，不重排、不复用；删除组件后编号作废并保留空位。
              </li>
              <li>改名或迁移目录不影响编号；新增分类时先在 NUMBER_PREFIX 中补一个 3 字母前缀，再从 001 起编号。</li>
              <li>
                提交前运行 <code className="sd-inline-code">npm run check:numbers</code>，会校验覆盖、重复、前缀格式与序号越界。
              </li>
            </ul>
          </section>

          <section className="sd-section">
            <h2 className="sd-h2">可访问性与健壮性</h2>
            <ul className="sd-list">
              <li>路由与示例都有错误边界，加载失败可重试或刷新页面，单个演示失败不会拖垮整页。</li>
              <li>
                搜索弹窗支持 combobox / listbox 语义、方向键选择、Tab 焦点陷阱、关闭后焦点复位与结果数量播报。
              </li>
              <li>第一个 Tab 是「跳到主要内容」；客户端路由切换后焦点落在新的页面标题上。</li>
              <li>窄屏演示可点「放大演示」，舞台在内部滚动查看，不会重复挂载引擎。</li>
            </ul>
          </section>

          <section className="sd-section">
            <h2 className="sd-h2">性能约定</h2>
            <ul className="sd-list">
              <li>组件源码与示例源码都按需加载：展开源码、切 Tab 或悬停时才请求，加载后进入 WeakMap 缓存，空闲时预取当前组件。</li>
              <li>
                Vue 源码（<code className="sd-inline-code">vue/*.vue</code>）同样惰性加载，React 模式下不会产生额外请求；
                切换框架只更新局部状态，不刷新页面。
              </li>
              <li>
                引擎内嵌的 base64 图片 / 字体已抽到 <code className="sd-inline-code">public/media/inline/</code>；
                站内资源由 <code className="sd-inline-code">npm run check:assets</code> 校验，避免出现 404。
              </li>
              <li>
                列表页只输出 <code className="sd-inline-code">meta.poster</code> 静态图；没有海报的组件才会在靠近视口时挂载实时预览，
                并推迟到空闲帧，避免 Canvas / WebGL 阻塞首屏与路由切换。
              </li>
              <li>源码分词使用延迟值与 LRU 行缓存；切换回看过的文件不再重复分词。</li>
              <li>悬停卡片、侧栏、搜索结果会预取目标示例；路由切换回到顶部并播放 160ms 淡入。</li>
            </ul>
            <p className="sd-p">
              新增组件时建议同时提供 <code className="sd-inline-code">poster</code>，让列表页保持纯图片渲染。
            </p>
          </section>

          <section className="sd-section">
            <h2 className="sd-h2">部署与 SEO</h2>
            <p className="sd-p">
              构建前会自动生成 <code className="sd-inline-code">public/sitemap.xml</code> 并更新 robots.txt；canonical 与
              OG / Twitter 标签使用 <code className="sd-inline-code">SITE.siteUrl</code>（当前 {SITE.siteUrl}），
              部署前请改成实际域名，或用 <code className="sd-inline-code">SITE_URL</code> 环境变量覆盖。
            </p>
          </section>

          <section className="sd-section">
            <h2 className="sd-h2">命令与快捷键</h2>
            <pre className="sd-code">{`npm run dev            # 本地开发
npm run build          # 生成 sitemap + 生产构建
npm run preview        # 预览构建产物
npm run generate:vue   # 生成 Vue 源码
npm run lint           # ESLint 自有代码
npm test               # 纯函数单元测试
npm run check:numbers  # 校验组件编号
npm run check:assets   # 校验站内资源引用
npm run check:vue      # 校验 Vue 源码完整性
npm run verify         # 全部校验 + lint + 测试 + 构建`}</pre>
            <ul className="sd-list">
              <li>
                <code className="sd-inline-code">Ctrl / ⌘ + K</code>：打开全局搜索（↑↓ 选择，Enter 打开，Esc 关闭）
              </li>
              <li>
                <code className="sd-inline-code">← / →</code>：组件页切换同分类的上/下一个组件
              </li>
              <li>
                <code className="sd-inline-code">#code=&lt;文件名&gt;</code> / <code className="sd-inline-code">?example=&lt;slug&gt;</code>
                ：直接定位到某个源码文件或示例
              </li>
            </ul>
          </section>
        </div>
    </div>
  );
}
