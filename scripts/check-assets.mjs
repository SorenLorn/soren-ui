import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const scanRoots = ['src/library', 'src/site', 'src/css', 'src/theme', 'src/App.jsx', 'src/main.jsx', 'index.html', 'src/styles.css'];
const exts = new Set(['.js', '.jsx', '.ts', '.tsx', '.css', '.html']);

const walk = (entry, out = []) => {
  if (!existsSync(entry)) return out;
  const info = statSync(entry);
  if (info.isDirectory()) {
    for (const name of readdirSync(entry)) walk(join(entry, name), out);
  } else if (exts.has(extname(entry))) {
    out.push(entry);
  }
  return out;
};

const files = scanRoots.flatMap(entry => walk(join(root, entry)));

// 匹配站内静态资源绝对路径（排除 //cdn 与源码路径）；带 ${} 的模板路径不参与校验
const PATH_RE = /['"`(](\/(?!\/|src\/|node_modules\/)[A-Za-z0-9_@%./-]+\.(?:png|jpe?g|webp|gif|svg|mp4|webm|mp3|wav|ogg|woff2?))['"`)]/g;

const refs = new Map();
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  let match;
  while ((match = PATH_RE.exec(text))) {
    const asset = match[1];
    const list = refs.get(asset) ?? [];
    list.push(file.replace(root + '\\', '').replace(root + '/', ''));
    refs.set(asset, list);
  }
}

const missing = [];
for (const [asset, sources] of refs) {
  if (!existsSync(join(root, 'public', asset))) missing.push({ asset, sources });
}

const publicFiles = walk(join(root, 'public'));

console.log(`站内资源引用 ${refs.size} 条，扫描文件 ${files.length} 个`);

if (missing.length) {
  console.error('\n以下资源在 public/ 下不存在：');
  for (const item of missing) console.error(`  - ${item.asset}  ←  ${item.sources.slice(0, 3).join(', ')}`);
  process.exit(1);
}

const referenced = new Set(refs.keys());
const unused = publicFiles
  .map(file => '/' + relative(join(root, 'public'), file).replaceAll('\\', '/'))
  .filter(url => !referenced.has(url));

console.log('\n资源校验通过：全部引用均能在 public/ 找到对应文件。');
if (unused.length) {
  console.log(`\n提示：${unused.length} 个 public 资源未被源码以静态字符串直接引用（可能是运行时拼接路径，删除前请确认），前 8 个：`);
  console.log(unused.slice(0, 8).map(item => '  - ' + item).join('\n'));
}
