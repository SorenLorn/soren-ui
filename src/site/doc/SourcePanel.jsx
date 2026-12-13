import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import CodeBlock from '../CodeBlock';
import CopyButton from '../CopyButton';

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
 * 组件源码按需加载：只有展开或预取时才请求，示例源码仍随注册表即时可用。
 */
export default function SourcePanel({ files = [], expanded, onExpandedChange, activeFile, onActiveFileChange, highlightRange = null }) {
  const [loaded, setLoaded] = useState({ code: '', status: 'idle' });

  const currentName = files.some(file => file.name === activeFile) ? activeFile : files[0]?.name;
  const current = files.find(file => file.name === currentName) ?? files[0];

  useEffect(() => {
    if (!expanded || !current) return undefined;

    const cached = current.code ?? sourceCache.get(current.load);
    if (cached != null) {
      setLoaded({ code: cached, status: 'ready' });
      return undefined;
    }

    let alive = true;
    setLoaded({ code: '', status: 'loading' });
    loadSource(current)
      .then(code => {
        if (alive) setLoaded({ code, status: 'ready' });
      })
      .catch(() => {
        if (alive) setLoaded({ code: '', status: 'error' });
      });

    return () => {
      alive = false;
    };
  }, [expanded, current]);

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
          {expanded && current && loaded.status === 'ready' && <CopyButton text={loaded.code} />}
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
          {loaded.status === 'ready' ? (
            <CodeBlock code={loaded.code} lang={current?.lang} highlightRange={highlightRange} />
          ) : (
            <div className="sp-code-state" role="status" aria-live="polite">
              {loaded.status === 'error' ? '源码加载失败，请重试。' : '正在加载源码…'}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
