import { CATEGORY_META } from './categories';
import { COMPONENT_NUMBERS, formatComponentNumber } from './numbers';
// 这里的 SOURCES 是来源登记表
import { DEFAULT_SOURCE_NAME, SOURCES as SOURCE_ORIGIN } from './sources';

/**
 * 组件自动注册（目录即结构，两层封顶）
 *
 * src/library/<分类>/<组件>/
 *   Foo.jsx            组件源码（Code Tab 主文件）
 *   Foo.css            可选，样式文件一并进入 Code Tab
 *   examples/*.jsx     可运行示例：一个文件 = 一个示例 = 一段可复制的源码
 *   preview.jsx        可选，首页缩略展示（只渲染组件本体）
 *   meta.js            可选，{ name, description, status, since, props, related, source }
 *
 * 溯源：第三方来源登记在 src/library/sources.js，组件 meta.source 可逐项覆盖。
 *
 * 约定：`_` 或 `.` 开头的目录/文件不注册（内部部件放这里）。
 */
const SOURCE_LOADERS = import.meta.glob('./*/*/*.{jsx,tsx,ts,css}', { query: '?raw', import: 'default' });
const DEMOS = import.meta.glob('./*/*/demo.{jsx,tsx}');
const PREVIEWS = import.meta.glob('./*/*/preview.{jsx,tsx}');
const METAS = import.meta.glob('./*/*/meta.js', { eager: true });
const EXAMPLES = import.meta.glob('./*/*/examples/*.{jsx,tsx}');
// 示例源码同样按需加载：首屏不再内联 ~200KB 示例文本，也不在启动时预计算用法片段
const EXAMPLE_LOADERS = import.meta.glob('./*/*/examples/*.{jsx,tsx}', {
  query: '?raw',
  import: 'default'
});
// Vue 版本源码与示例按框架惰性加载，React 模式下不会产生额外请求
const VUE_SOURCES = import.meta.glob('./*/*/vue/*.vue', { query: '?raw', import: 'default' });

// 这些文件不进入代码页；motion-runtime 已合并为 src/library/_shared/motion-runtime.ts
const SKIP_FILES = new Set(['demo.jsx', 'demo.tsx', 'preview.jsx', 'preview.tsx', 'meta.js', 'motion-runtime.ts']);

const toTitleCase = slug =>
  slug
    .split(/[-_]/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const stripExt = file => file.replace(/\.(jsx|tsx)$/, '');

const toLabel = file => toTitleCase(stripExt(file));

const langOf = name => {
  if (name.endsWith('.css')) return 'css';
  if (name.endsWith('.tsx')) return 'tsx';
  if (name.endsWith('.ts')) return 'ts';
  return 'jsx';
};

const extRank = name => (name.endsWith('.css') ? 1 : 0);

/** 同一入口允许 .jsx / .tsx 两种实现 */
const pickModule = (modules, prefix) => {
  const key = Object.keys(modules).find(item => item === `${prefix}.jsx` || item === `${prefix}.tsx`);
  return key ? modules[key] : null;
};

const isIgnored = segment => !segment || segment.startsWith('_') || segment.startsWith('.');

/* ------------------------------------------------------------------
   溯源信息：sources.js 提供默认值，组件 meta.js 的 source 逐项覆盖
   ------------------------------------------------------------------ */
const EXTERNAL_URL_RE = /^https?:\/\//i;

const mergeSourceFields = (base, override) => {
  const merged = { ...base };
  if (!override || typeof override !== 'object') return merged;
  for (const [field, value] of Object.entries(override)) {
    if (value === undefined || value === null || value === '') continue;
    merged[field] = value;
  }
  return merged;
};

/** 链接必须是合法外链，否则视为未配置（宁可不展示，也不给死链） */
const toSource = raw => {
  if (!raw || typeof raw !== 'object') return null;
  const url = typeof raw.url === 'string' ? raw.url.trim() : '';
  if (!EXTERNAL_URL_RE.test(url)) return null;
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : DEFAULT_SOURCE_NAME;
  const note = typeof raw.note === 'string' ? raw.note.trim() : '';
  return { name, url, derived: raw.derived === true, note };
};


function parseSourcePath(path) {
  const [category, component, file] = path.replace(/^\.\//, '').split('/');
  return { category, component, file };
}

function parseExamplePath(path) {
  const [category, component, , file] = path.replace(/^\.\//, '').split('/');
  return { category, component, file };
}

function buildComponentMap() {
  const components = new Map();

  for (const [path, load] of Object.entries(SOURCE_LOADERS)) {
    const { category, component, file } = parseSourcePath(path);
    if (SKIP_FILES.has(file) || isIgnored(category) || isIgnored(component)) continue;

    const key = `${category}/${component}`;
    if (!components.has(key)) components.set(key, { categorySlug: category, slug: component, files: [] });
    components.get(key).files.push({ name: file, lang: langOf(file), load });
  }

  for (const entry of components.values()) {
    entry.files.sort((a, b) => extRank(a.name) - extRank(b.name) || a.name.localeCompare(b.name));

    const meta = METAS[`./${entry.categorySlug}/${entry.slug}/meta.js`]?.default ?? {};

    entry.name = meta.name || toTitleCase(entry.slug);
    entry.description = meta.description || '';
    entry.icon = meta.icon || null;
    entry.status = meta.status || 'stable';
    entry.since = meta.since || null;
    entry.props = Array.isArray(meta.props) ? meta.props : [];
    entry.related = Array.isArray(meta.related) ? meta.related : [];
    entry.notes = Array.isArray(meta.notes) ? meta.notes.filter(note => note && note.title && note.text) : [];
    // 来源登记在 sources.js；单个组件可用 meta.source 覆盖（字段级合并）
    entry.source = toSource(mergeSourceFields(SOURCE_ORIGIN[`${entry.categorySlug}/${entry.slug}`], meta.source));
    // 编号登记在 numbers.js，按 `<分类>/<组件>` 查找；未登记则不显示编号
    entry.number = formatComponentNumber(entry.categorySlug, COMPONENT_NUMBERS[`${entry.categorySlug}/${entry.slug}`]);
    entry.load = pickModule(DEMOS, `./${entry.categorySlug}/${entry.slug}/demo`);
    // 有海报时列表页直接出图，不再挂载预览组件（LeiBox 组件全部走这条路）
    entry.poster = typeof meta.poster === 'string' && meta.poster.startsWith('/') ? meta.poster : null;
    entry.preview = entry.poster ? null : pickModule(PREVIEWS, `./${entry.categorySlug}/${entry.slug}/preview`);
    entry.examples = [];
    entry.categoryName = toTitleCase(entry.categorySlug);
    entry.path = `/c/${entry.categorySlug}/${entry.slug}`;
  }

  for (const [path, load] of Object.entries(EXAMPLES)) {
    const { category, component, file } = parseExamplePath(path);
    const entry = components.get(`${category}/${component}`);
    if (!entry) continue;

    const slug = stripExt(file);

    entry.examples.push({
      slug,
      name: toLabel(file),
      file,
      load,
      loadCode: EXAMPLE_LOADERS[path],
      vueFile: 'basic.vue',
      loadVueCode: VUE_SOURCES[`./${category}/${component}/vue/basic.vue`]
    });
  }

  for (const entry of components.values()) {
    entry.examples.sort((a, b) => a.slug.localeCompare(b.slug));

    // React Tab：示例源码 → 组件源码 → 样式，全部走惰性 loader
    entry.codeFiles = [
      ...entry.examples.map(example => ({
        name: example.file,
        lang: langOf(example.file),
        example: example.slug,
        load: example.loadCode
      })),
      ...entry.files
    ];

    // Vue Tab：basic.vue 示例 + 对应组件 SFC，同样惰性加载
    const vuePrefix = `./${entry.categorySlug}/${entry.slug}/vue/`;
    entry.vueFiles = Object.entries(VUE_SOURCES)
      .filter(([path]) => path.startsWith(vuePrefix))
      .map(([path, load]) => ({ name: path.slice(vuePrefix.length), lang: 'vue', load }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  return components;
}

function buildCategories(componentMap) {
  const byCategory = new Map();

  for (const component of componentMap.values()) {
    if (!byCategory.has(component.categorySlug)) byCategory.set(component.categorySlug, []);
    byCategory.get(component.categorySlug).push(component);
  }

  const known = new Map(CATEGORY_META.map(item => [item.slug, item]));
  const orderedSlugs = [
    ...CATEGORY_META.map(item => item.slug).filter(slug => byCategory.has(slug)),
    ...[...byCategory.keys()].filter(slug => !known.has(slug)).sort()
  ];

  const categories = orderedSlugs.map(slug => {
    const meta = known.get(slug) || {};
    const categoryName = meta.name || toTitleCase(slug);
    const components = byCategory.get(slug).sort((a, b) => a.name.localeCompare(b.name));

    // 复用同一份对象引用，prev/next 与详情页拿到的字段保持一致
    components.forEach(component => {
      component.categoryName = categoryName;
    });

    return {
      slug,
      name: categoryName,
      description: meta.description || '',
      components
    };
  });

  for (const category of categories) {
    category.components.forEach((component, index, list) => {
      component.prev = index > 0 ? list[index - 1] : null;
      component.next = index < list.length - 1 ? list[index + 1] : null;
    });
  }

  return categories;
}

const componentMap = buildComponentMap();

// 开发态自检：编号缺失或重复会直接提示，避免静默错号
if (import.meta.env.DEV) {
  const seen = new Map();
  for (const [key, entry] of componentMap) {
    if (!entry.number) {
      console.warn(`[numbers] 缺少编号：${key}，请在 src/library/numbers.js 登记`);
      continue;
    }
    const owner = seen.get(entry.number);
    if (owner) console.warn(`[numbers] 编号重复：${entry.number} 同时用于 ${owner} 与 ${key}`);
    else seen.set(entry.number, key);
  }
}

export const categories = buildCategories(componentMap);

export const componentCount = componentMap.size;

export const categoryCount = categories.length;

export const firstCategory = categories[0];

export function findCategory(slug) {
  return categories.find(category => category.slug === slug);
}

export function findComponent(categorySlug, componentSlug) {
  return componentMap.get(`${categorySlug}/${componentSlug}`);
}

export function findComponentBySlug(componentSlug) {
  return [...componentMap.values()].find(component => component.slug === componentSlug);
}

const prefetched = new WeakSet();

/** 悬停 / 聚焦时预热目标组件的示例模块，缩短点击后的空白与等待 */
export function prefetchComponent(component) {
  if (!component || prefetched.has(component)) return;
  prefetched.add(component);
  const load = component.examples?.[0]?.load || component.load || component.preview;
  if (typeof load === 'function') {
    Promise.resolve()
      .then(load)
      .catch(() => {});
  }
}
