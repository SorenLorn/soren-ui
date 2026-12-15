import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCES } from '../src/library/sources.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const library = join(root, 'src', 'library');
const headers = { 'User-Agent': 'Mozilla/5.0' };
const assetCache = new Map();

const MAX_FETCHES = 16;
let activeFetches = 0;
const fetchQueue = [];

const withFetchSlot = task =>
  new Promise((resolve, reject) => {
    const run = () => {
      activeFetches += 1;
      task()
        .then(resolve, reject)
        .finally(() => {
          activeFetches -= 1;
          const next = fetchQueue.shift();
          if (next) next();
        });
    };
    if (activeFetches < MAX_FETCHES) run();
    else fetchQueue.push(run);
  });

const mapLimit = async (items, limit, worker) => {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
    }
  });
  await Promise.all(runners);
  return results;
};

const pascal = slug =>
  slug
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

const fetchText = url =>
  withFetchSlot(async () => {
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    return response.text();
  });

const fetchAsset = hash => {
  if (assetCache.has(hash)) return assetCache.get(hash);
  const task = fetchText(`https://leibox.pantoria.cn/doc-assets/${hash}.json`)
    .then(text => JSON.parse(text))
    .catch(() => ({}));
  assetCache.set(hash, task);
  return task;
};

const findUpstreamVue = async (url, needles) => {
  const html = await fetchText(url);
  const hashes = [...new Set(html.match(/\/doc-assets\/[a-zA-Z0-9._-]+\.json/g) ?? [])].map(
    item => item.split('/').pop().replace('.json', '')
  );

  const assets = await Promise.all(hashes.map(fetchAsset));
  const candidates = [];

  for (const asset of assets) {
    const source = asset?.source;
    if (typeof source !== 'string' || !source.includes('<script setup')) continue;
    if (!needles.some(needle => needle && source.includes(needle))) continue;
    candidates.push(source);
  }

  candidates.sort((a, b) => a.length - b.length);
  return candidates[0] ?? null;
};

const genericVue = (componentName, creator, hasEngine) => {
  if (!hasEngine) {
    return `<!-- ${componentName} 目前只提供 React 实现；此文件是 Vue 用法占位，请替换为对应的 Vue 组件。 -->\n<script setup lang="ts">\n</script>\n\n<template>\n  <div class="${componentName.toLowerCase()}-vue-placeholder" />\n</template>\n`;
  }

  return `<script setup lang="ts">\nimport { ref, onMounted, onBeforeUnmount } from 'vue';\nimport { ${creator} } from './${componentName}Engine.js';\n\nconst host = ref<HTMLElement | null>(null);\nlet controller: { destroy?: () => void } | undefined;\n\nonMounted(() => {\n  if (host.value) controller = ${creator}(host.value);\n});\n\nonBeforeUnmount(() => controller?.destroy?.());\n</script>\n\n<template>\n  <div ref="host" />\n</template>\n`;
};

const vueExample = (componentName, isImported) =>
  `${isImported ? '' : `<!-- ${componentName} 为项目自建的 React 实现；下面是 Vue 用法示意，组件本体需自行移植。 -->\n`}<script setup lang="ts">\nimport ${componentName} from './${componentName}.vue';\n</script>\n\n<template>\n  <${componentName} />\n</template>\n`;

const queue = [];
for (const category of readdirSync(library, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith('_') || category.name.startsWith('.')) continue;

  for (const component of readdirSync(join(library, category.name), { withFileTypes: true })) {
    if (!component.isDirectory()) continue;
    const slug = component.name;
    const dir = join(library, category.name, slug);
    if (!existsSync(join(dir, 'meta.js'))) continue;

    const name = pascal(slug);
    const vueDir = join(dir, 'vue');
    // 已生成过的组件直接跳过，支持中断后继续
    if (existsSync(join(vueDir, `${name}.vue`)) && existsSync(join(vueDir, 'basic.vue'))) continue;

    queue.push({ category: category.name, slug, dir, name });
  }
}

let generatedComponent = 0;
let upstreamComponent = 0;
let examples = 0;

await mapLimit(queue, 8, async ({ category, slug, dir, name }) => {
  const wrapper = readdirSync(dir).find(file => /\.tsx?$/.test(file) && !file.includes('Engine'));
  const wrapperCode = wrapper ? readFileSync(join(dir, wrapper), 'utf8') : '';
  const engineImport = wrapperCode.match(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/\w+Engine\.js['"]/);
  const engineSymbols = (engineImport?.[1] ?? '')
    .split(',')
    .map(item => item.replace(/^type\s+/, '').trim())
    .filter(Boolean);
  const creator = engineSymbols[0] ?? `mount${name}`;
  const hasEngine = readdirSync(dir).some(file => file.endsWith('Engine.js'));
  const origin = SOURCES[`${category}/${slug}`];
  const isImported = origin?.name === 'LeiBox' && String(origin.url).includes('leibox.pantoria.cn');

  let componentSource = null;
  if (isImported) {
    try {
      componentSource = await findUpstreamVue(origin.url, [
        name,
        `mount${name}`,
        `create${name}`,
        ...engineSymbols
      ]);
    } catch {
      componentSource = null;
    }
  }

  const vueDir = join(dir, 'vue');
  mkdirSync(vueDir, { recursive: true });
  const componentFile = join(vueDir, `${name}.vue`);

  if (componentSource) {
    writeFileSync(
      componentFile,
      componentSource.replace(/from\s+['"]\.\/motion-runtime['"]/g, 'from "../../_shared/motion-runtime"'),
      'utf8'
    );
    upstreamComponent += 1;
  } else {
    writeFileSync(componentFile, genericVue(name, creator, hasEngine), 'utf8');
    generatedComponent += 1;
  }

  writeFileSync(join(vueDir, 'basic.vue'), vueExample(name, isImported), 'utf8');
  examples += 1;
  console.log(`  ${category}/${slug} ${componentSource ? 'upstream' : 'generic'}`);
});

console.log(
  `Vue 源码生成完成：新增上游 SFC ${upstreamComponent} 份、通用 SFC ${generatedComponent} 份、示例 ${examples} 份（跳过已有 ${120 - queue.length} 个组件）`
);
