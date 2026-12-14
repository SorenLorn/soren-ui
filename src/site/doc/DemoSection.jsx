import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Code2, RotateCcw } from 'lucide-react';
import CopyButton from '../CopyButton';
import ErrorBoundary from '../ErrorBoundary';
import ProvenanceLink from './ProvenanceLink';
import { buildUsage, extractSnippet } from '../../library/usage';

function DemoCard({ id, title, load, loadCode, loadVueCode, sourceFile, source, poster, framework, onShowSource }) {
  const [nonce, setNonce] = useState(0);
  const [armed, setArmed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const Preview = useMemo(() => (load ? lazy(load) : null), [load]);

  // 先画海报，把组件初始化推迟到空闲帧，避免 Canvas / WebGL 抢路由切换的首帧
  useEffect(() => {
    if (!Preview) return undefined;

    let idleId = null;
    let timerId = null;
    const arm = () => setArmed(true);

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(arm, { timeout: 160 });
    } else {
      timerId = window.setTimeout(arm, 30);
    }

    return () => {
      if (idleId !== null) window.cancelIdleCallback(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [Preview]);

  const getUsageText = useCallback(async () => {
    if (framework === 'vue') {
      if (!loadVueCode) return '';
      return loadVueCode();
    }

    if (!loadCode) return '';
    const code = await loadCode();
    return buildUsage(code, extractSnippet(code)).text;
  }, [framework, loadCode, loadVueCode]);

  const prefetchCode = useCallback(() => {
    const loader = framework === 'vue' ? loadVueCode : loadCode;
    if (loader) loader().catch(() => {});
  }, [framework, loadCode, loadVueCode]);

  if (!Preview) return null;

  const mountPreview = armed || !poster;

  return (
    <article className="sp" id={id}>
      <div className="sp-bar">
        <span className="demo-card-title">{title}</span>
        <div className="sp-bar-actions">
          <button
            type="button"
            className="sp-ghost sp-zoom-btn"
            aria-pressed={zoomed}
            onClick={() => setZoomed(value => !value)}
          >
            {zoomed ? '还原' : '放大演示'}
          </button>
          <button type="button" className="sp-ghost" onClick={() => setNonce(count => count + 1)}>
            <RotateCcw size={12} />
            重置
          </button>
          {loadCode && (
            <CopyButton
              getText={getUsageText}
              label="复制用法"
              variant="ghost"
              title={framework === 'vue' ? '复制 Vue 示例源码' : '复制最小用法片段或完整示例文件'}
              onPrefetch={prefetchCode}
            />
          )}
          {sourceFile && onShowSource && (
            <button
              type="button"
              className="sp-ghost"
              onClick={() => onShowSource(sourceFile)}
              onPointerEnter={prefetchCode}
              onFocus={prefetchCode}
            >
              <Code2 size={12} />
              源码
            </button>
          )}
        </div>
      </div>

      <div className={`sp-preview sp-preview--demo${zoomed ? ' is-zoomed' : ''}`}>
        <ProvenanceLink source={source} />
        <p className="sp-mobile-hint">演示按桌面宽度设计，点击「放大演示」后可横向拖动查看。</p>
        <div className="sp-preview-inner">
          {mountPreview ? (
            <ErrorBoundary variant="compact" key={`${title}-${nonce}`}>
              <Suspense
                fallback={
                  poster ? <img className="sp-demo-fallback" src={poster} alt="" decoding="async" /> : null
                }
              >
                <Preview key={nonce} />
              </Suspense>
            </ErrorBoundary>
          ) : poster ? (
            <img className="sp-demo-fallback" src={poster} alt="" decoding="async" />
          ) : null}
        </div>
      </div>
    </article>
  );
}

/**
 * @param {{ slug: string, name: string, load: Function, loadCode: Function }[]} examples
 * @param {Function|null} fallback 无 examples 时退回 demo.jsx
 * @param {{ name: string, url: string, derived: boolean, note?: string }|null} source 组件来源，null 时不显示溯源入口
 */
export default function DemoSection({
  examples = [],
  fallback = null,
  fallbackTitle = 'Basic',
  source = null,
  poster = null,
  framework = 'react',
  onShowSource
}) {
  if (examples.length === 0 && !fallback) {
    return (
      <p className="doc-empty">
        还没有可运行示例。在组件目录下新建 <code className="sd-inline-code">examples/basic.jsx</code> 即可自动出现。
      </p>
    );
  }

  return (
    <div className="demo-stack">
      {examples.map(example => (
        <DemoCard
          key={example.slug}
          id={`example-${example.slug}`}
          title={example.name}
          load={example.load}
          loadCode={example.loadCode}
          loadVueCode={example.loadVueCode}
          sourceFile={framework === 'vue' ? example.vueFile : example.file}
          source={source}
          poster={poster}
          framework={framework}
          onShowSource={onShowSource}
        />
      ))}

      {examples.length === 0 && fallback && (
        <DemoCard title={fallbackTitle} load={fallback} source={source} poster={poster} framework={framework} />
      )}
    </div>
  );
}
