import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import CodeBlock from '../CodeBlock';
import CopyButton from '../CopyButton';
import { extractSnippet } from '../../library/usage';

const FRAMEWORKS = [
  { id: 'react', label: 'React' },
  { id: 'vue', label: 'Vue' }
];

const FrameworkIcon = ({ framework }) =>
  framework === 'react' ? (
    <svg
      className="sp-fw-icon sp-fw-icon--react"
      viewBox="0 0 24 24"
      width="14"
      height="14"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="2.05" fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <ellipse cx="12" cy="12" rx="10.5" ry="4.2" />
        <ellipse cx="12" cy="12" rx="10.5" ry="4.2" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10.5" ry="4.2" transform="rotate(120 12 12)" />
      </g>
    </svg>
  ) : (
    <svg
      className="sp-fw-icon sp-fw-icon--vue"
      viewBox="0 0 261.76 226.69"
      width="14"
      height="14"
      aria-hidden="true"
    >
      <path fill="#41B883" d="M161.096.001l-30.225 52.32L100.656.001H.001L130.88 226.69 261.76.001z" />
      <path fill="#34495E" d="M161.096.001l-30.225 52.32L100.656.001H52.32l78.56 136.06L209.44.001z" />
    </svg>
  );

/** 源码文本缓存：key 用 loader 函数本身，组件页卸载后也能被 WeakMap 回收 */
const sourceCache = new WeakMap();
const pendingLoads = new WeakMap();

const loadSource = file => {
  if (file.code != null) return Promise.resolve(file.code);
  if (sourceCache.has(file.load)) return Promise.resolve(sourceCache.get(file.load));

  let task = pendingLoads.get(file.load);
  if (!task) {
    task = Promise.resolve()
      .then(() => file.load())
      .then(code => {
        sourceCache.set(file.load, code);
        pendingLoads.delete(file.load);
        return code;
      })
      .catch(error => {
        pendingLoads.delete(file.load);
        throw error;
      });
    pendingLoads.set(file.load, task);
  }
  return task;
};

/** 悬停 / 聚焦时预取，展开面板时直接命中缓存 */
const prefetchSource = file => {
  if (!file || file.code != null || sourceCache.has(file.load)) return;
  loadSource(file).catch(() => {});
};

/**
 * 受控的源码折叠面板：文件 Tab 由注册表派生（示例文件 → 组件源码 → 样式）
 * 所有源码都按需加载：只有展开或预取时才请求；示例源码加载后再计算 JSX 片段高亮区间。
 */
export default function SourcePanel({
  files = [],
  expanded,
  onExpandedChange,
  activeFile,
  onActiveFileChange,
  highlightRange = null,
  highlightExample = false,
  framework = 'react',
  onFrameworkChange,
  prefetchFramework
}) {
  const [loaded, setLoaded] = useState({ code: '', status: 'idle', name: null });

  const currentName = files.some(file => file.name === activeFile) ? activeFile : files[0]?.name;
  const current = files.find(file => file.name === currentName) ?? files[0];

  useEffect(() => {
    if (!expanded || !current) return undefined;

    const name = current.name;
    const cached = current.code ?? sourceCache.get(current.load);
    if (cached != null) {
      setLoaded({ code: cached, status: 'ready', name });
      return undefined;
    }

    let alive = true;
    setLoaded({ code: '', status: 'loading', name });
    loadSource(current)
      .then(code => {
        if (alive) setLoaded({ code, status: 'ready', name });
      })
      .catch(() => {
        if (alive) setLoaded({ code: '', status: 'error', name });
      });

    return () => {
      alive = false;
    };
  }, [expanded, current]);

  const ready = loaded.status === 'ready' && loaded.name === currentName;
  const errored = loaded.status === 'error' && loaded.name === currentName;

  // 示例文件加载完成后再定位 `return ( … )` 片段，供「源码」按钮与 #code= 深链高亮
  const snippetRange = useMemo(() => {
    if (!highlightExample || !ready || !current?.example) return null;
    const snippet = extractSnippet(loaded.code);
    return snippet ? { start: snippet.startLine, end: snippet.endLine } : null;
  }, [highlightExample, ready, loaded, current]);

  if (files.length === 0) return null;

  return (
    <section className="sp">
      <div className="sp-bar">
        <div className="sp-tabs">
          {expanded ? (
            <div className="sp-files">
              {files.map(file => (
                <button
                  key={file.name}
                  type="button"
                  className={`sp-file${file.name === currentName ? ' is-active' : ''}`}
                  aria-pressed={file.name === currentName}
                  onClick={() => onActiveFileChange?.(file.name)}
                  onPointerEnter={() => prefetchSource(file)}
                  onFocus={() => prefetchSource(file)}
                >
                  {file.name}
                </button>
              ))}
            </div>
          ) : (
            <span className="sp-label">源码</span>
          )}
        </div>

        <div className="sp-bar-actions">
          <div
            className="sp-frameworks"
            role="group"
            aria-label="源码格式"
            onKeyDown={event => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
              event.preventDefault();
              const next = framework === 'react' ? 'vue' : 'react';
              onFrameworkChange?.(next);
              event.currentTarget.querySelector(`[data-framework="${next}"]`)?.focus();
            }}
          >
            {FRAMEWORKS.map(item => (
              <button
                key={item.id}
                type="button"
                data-framework={item.id}
                className={`sp-fw${framework === item.id ? ' is-active' : ''}`}
                aria-pressed={framework === item.id}
                onClick={() => onFrameworkChange?.(item.id)}
                onPointerEnter={() => prefetchFramework?.(item.id)}
                onFocus={() => prefetchFramework?.(item.id)}
              >
                <FrameworkIcon framework={item.id} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          {expanded && current && ready && <CopyButton text={loaded.code} />}
          <button
            type="button"
            className="sp-toggle"
            aria-expanded={expanded}
            onClick={() => onExpandedChange(!expanded)}
            onPointerEnter={() => prefetchSource(current)}
            onFocus={() => prefetchSource(current)}
          >
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {expanded ? '收起' : `展开 · ${files.length} 个文件`}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="sp-code">
          {ready ? (
            <CodeBlock
              key={`${framework}:${currentName}`}
              code={loaded.code}
              lang={current?.lang}
              highlightRange={highlightRange ?? snippetRange}
            />
          ) : (
            <div className="sp-code-state" role="status" aria-live="polite">
              {errored ? '源码加载失败，请重试。' : '正在加载源码…'}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
