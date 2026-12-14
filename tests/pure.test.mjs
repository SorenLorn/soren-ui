import assert from 'node:assert/strict';
import test from 'node:test';
import { COMPONENT_NUMBERS, formatComponentNumber } from '../src/library/numbers.js';
import { buildUsage, extractSnippet } from '../src/library/usage.js';

test('extractSnippet 跳过清理函数并优先定位 export default 的返回块', () => {
  const code = [
    'function Helper() {',
    '  useEffect(() => {',
    '    return () => clear();',
    '  }, []);',
    '  return <i />;',
    '}',
    'export default function Basic() {',
    '  return (',
    '    <Card />',
    '  );',
    '}',
    ''
  ].join('\n');

  const snippet = extractSnippet(code);
  assert.equal(snippet.code, '<Card />');
  assert.equal(snippet.startLine, 9);
  assert.equal(snippet.endLine, 9);
});

test('无状态示例的复制文本是 import + 最小 JSX 片段', () => {
  const code = [
    "import { Card } from '../Card';",
    'export default function Basic() {',
    '  return (',
    '    <Card />',
    '  );',
    '}',
    ''
  ].join('\n');

  const usage = buildUsage(code, extractSnippet(code));
  assert.equal(usage.kind, 'snippet');
  assert.match(usage.text, /^import \{ Card \}/);
  assert.match(usage.text, /<Card \/>/);
});

test('含 hook 的示例回退到完整文件，保证可运行', () => {
  const code = [
    "import { useState } from 'react';",
    'export default function Basic() {',
    '  const [value] = useState(0);',
    '  return <b>{value}</b>;',
    '}',
    ''
  ].join('\n');

  const usage = buildUsage(code, extractSnippet(code));
  assert.equal(usage.kind, 'file');
  assert.match(usage.text, /useState\(0\)/);
});

test('组件编号按分类前缀补零，非法值不生成编号', () => {
  assert.equal(formatComponentNumber('cards', 8), 'CRD-008');
  assert.equal(formatComponentNumber('segmented-controls', 3), 'SCG-003');
  assert.equal(formatComponentNumber('cards', 0), null);
  assert.equal(formatComponentNumber('cards', 1000), null);
  assert.equal(formatComponentNumber('unknown', 1), null);
});

test('登记表内同一分类没有重复编号', () => {
  const seen = new Set();
  for (const [key, value] of Object.entries(COMPONENT_NUMBERS)) {
    const category = key.split('/')[0];
    const unique = `${category}:${value}`;
    assert.ok(!seen.has(unique), `重复编号: ${unique}`);
    seen.add(unique);
  }
  assert.ok(seen.size > 0);
});
