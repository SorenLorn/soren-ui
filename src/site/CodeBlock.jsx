import { useDeferredValue, useEffect, useMemo, useRef } from 'react';
import { toLines, tokenize } from './highlight';

/**
 * 行数据缓存：切回已看过的文件时不再重新分词。
 * key 同时包含语言与源码，避免不同组件同名文件串味。
 */
const lineCache = new Map();
const CACHE_LIMIT = 24;

const getLines = (code, lang) => {
  const key = `${lang}\u0000${code}`;
  const cached = lineCache.get(key);
  if (cached) {
    // 轻量 LRU：命中后挪到末尾，淘汰最旧的一项
    lineCache.delete(key);
    lineCache.set(key, cached);
    return cached;
  }

  const lines = toLines(tokenize(code, lang));
  lineCache.set(key, lines);
  if (lineCache.size > CACHE_LIMIT) lineCache.delete(lineCache.keys().next().value);
  return lines;
};

/** @param {{ start: number, end: number }|null} highlightRange 1-based 行号区间 */
export default function CodeBlock({ code, lang = 'jsx', highlightRange = null }) {
  const containerRef = useRef(null);
  // 切 Tab 时先让按钮状态立即更新，分词与长列表渲染放到低优先级
  const deferredCode = useDeferredValue(code ?? '');
  const lines = useMemo(() => getLines(deferredCode, lang), [deferredCode, lang]);
  const start = highlightRange?.start ?? 0;
  const end = highlightRange?.end ?? 0;

  // 有高亮区间时把首行滚到可视区（只滚动代码容器，不带动整页）
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !highlightRange) return;

    const target = container.querySelector('.code-line.is-hl');
    if (!target) return;

    const delta = target.getBoundingClientRect().top - container.getBoundingClientRect().top;
    container.scrollTop = Math.max(0, container.scrollTop + delta - 60);
  }, [highlightRange, deferredCode]);

  return (
    <div className="sp-code-body" ref={containerRef}>
      {lines.map((line, lineIndex) => {
        const lineNumber = lineIndex + 1;
        const highlighted = lineNumber >= start && lineNumber <= end;

        return (
          <div className={`code-line${highlighted ? ' is-hl' : ''}`} key={lineIndex}>
            <span className="code-ln">{lineNumber}</span>
            <span className="code-txt">
              {line.length === 0
                ? '\u00A0'
                : line.map((token, tokenIndex) =>
                    token.className ? (
                      <span key={tokenIndex} className={token.className}>
                        {token.text}
                      </span>
                    ) : (
                      <span key={tokenIndex}>{token.text}</span>
                    )
                  )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
