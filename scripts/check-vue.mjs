import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const library = join(root, 'src', 'library');

const pascal = slug =>
  slug
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

const problems = [];
let count = 0;

for (const category of readdirSync(library, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith('_') || category.name.startsWith('.')) continue;

  for (const component of readdirSync(join(library, category.name), { withFileTypes: true })) {
    if (!component.isDirectory()) continue;
    const dir = join(library, category.name, component.name);
    if (!existsSync(join(dir, 'meta.js'))) continue;

    count += 1;
    const name = pascal(component.name);
    for (const file of [`${name}.vue`, 'basic.vue']) {
      const path = join(dir, 'vue', file);
      if (!existsSync(path)) {
        problems.push(`${category.name}/${component.name}: 缺少 vue/${file}`);
        continue;
      }
      const code = readFileSync(path, 'utf8');
      if (!code.includes('<script setup') || !code.includes('<template')) {
        problems.push(`${category.name}/${component.name}: vue/${file} 不是有效的 Vue SFC`);
      }
    }
  }
}

if (problems.length) {
  console.error('Vue 源码校验失败：');
  for (const item of problems) console.error('  - ' + item);
  process.exit(1);
}

console.log(`Vue 源码校验通过：${count} 个组件均有组件 SFC 与 basic.vue 示例。`);
