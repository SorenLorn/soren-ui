import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPONENT_NUMBERS, NUMBER_PREFIX, formatComponentNumber } from '../src/library/numbers.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const library = join(root, 'src', 'library');

const isComponentDir = path =>
  existsSync(join(path, 'meta.js')) ||
  readdirSync(path).some(name => /\.(jsx|tsx)$/.test(name));

/** 目录即事实：扫描 src/library/<分类>/<组件>/ */
const actual = [];
for (const category of readdirSync(library, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith('_') || category.name.startsWith('.')) continue;
  const categoryDir = join(library, category.name);
  for (const component of readdirSync(categoryDir, { withFileTypes: true })) {
    if (!component.isDirectory() || component.name.startsWith('_') || component.name.startsWith('.')) continue;
    const dir = join(categoryDir, component.name);
    if (isComponentDir(dir)) actual.push(`${category.name}/${component.name}`);
  }
}

const errors = [];
const warnings = [];
const actualSet = new Set(actual);
const registered = Object.keys(COMPONENT_NUMBERS);

for (const key of actual) {
  if (!(key in COMPONENT_NUMBERS)) errors.push(`缺少编号：${key}`);
}
for (const key of registered) {
  if (!actualSet.has(key)) errors.push(`登记了不存在的组件：${key}`);
}

const prefixes = Object.values(NUMBER_PREFIX);
prefixes.forEach((prefix, index) => {
  if (prefixes.indexOf(prefix) !== index) errors.push(`分类前缀重复：${prefix}`);
  if (!/^[A-Z]{3}$/.test(prefix)) errors.push(`分类前缀必须是 3 个大写字母：${prefix}`);
});

const byCategory = new Map();
for (const key of actual) {
  const [category] = key.split('/');
  if (!NUMBER_PREFIX[category]) {
    errors.push(`分类缺少前缀：${category}（请在 numbers.js 的 NUMBER_PREFIX 中补充）`);
  }
  const value = COMPONENT_NUMBERS[key];
  if (!Number.isInteger(value)) continue;
  if (!byCategory.has(category)) byCategory.set(category, new Map());
  const bucket = byCategory.get(category);
  if (bucket.has(value)) errors.push(`编号重复：${formatComponentNumber(category, value)} 同时用于 ${bucket.get(value)} 与 ${key}`);
  else bucket.set(value, key);
}

for (const [category, bucket] of byCategory) {
  const numbers = [...bucket.keys()].sort((a, b) => a - b);
  const max = numbers.at(-1) ?? 0;
  for (const value of numbers) {
    if (value < 1 || value > 999) errors.push(`编号越界：${category}/${bucket.get(value)} = ${value}`);
  }
  const missing = [];
  for (let value = 1; value <= max; value += 1) {
    if (!bucket.has(value)) missing.push(value);
  }
  if (missing.length) {
    warnings.push(`${category} 存在空号：${missing.map(value => formatComponentNumber(category, value)).join('、')}（已删除组件的编号作废，可保留）`);
  }
  if (max >= 990) warnings.push(`${category} 已用到 ${formatComponentNumber(category, max)}，接近 999 上限`);
}

const rows = [...byCategory.entries()]
  .map(([category, bucket]) => `${NUMBER_PREFIX[category] ?? '???'} ${String(bucket.size).padStart(3)}  ${category}`)
  .sort();

console.log(rows.join('\n'));
console.log(`\n组件 ${actual.length} 个，编号 ${registered.length} 条`);

if (warnings.length) {
  console.log('\n提示：');
  warnings.forEach(item => console.log('  - ' + item));
}

if (errors.length) {
  console.error('\n编号校验失败：');
  errors.forEach(item => console.error('  - ' + item));
  process.exit(1);
}

console.log('\n编号校验通过：覆盖完整、无重复、字段合法。');
