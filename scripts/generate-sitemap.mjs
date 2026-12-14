import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../src/site/config.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = (process.env.SITE_URL || SITE.siteUrl).replace(/\/+$/, '');

const escapeXml = value => value.replace(/[<>&'"]/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char]);

const library = join(root, 'src', 'library');
const paths = ['/', '/docs', '/tools', '/c'];

for (const category of readdirSync(library, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith('_') || category.name.startsWith('.')) continue;
  const categoryDir = join(library, category.name);
  paths.push(`/c/${category.name}`);

  for (const component of readdirSync(categoryDir, { withFileTypes: true })) {
    if (!component.isDirectory() || !existsSync(join(categoryDir, component.name, 'meta.js'))) continue;
    paths.push(`/c/${category.name}/${component.name}`);
  }
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...paths.map(path => `  <url><loc>${escapeXml(base + path)}</loc></url>`),
  '</urlset>',
  ''
].join('\n');

writeFileSync(join(root, 'public', 'sitemap.xml'), xml, 'utf8');
writeFileSync(
  join(root, 'public', 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
  'utf8'
);

console.log(`sitemap 已生成：${paths.length} 个 URL，域名 ${base}`);
