import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { categories, prefetchComponent } from '../library/registry';

const MAX_RESULTS = 8;
const DEFAULT_RESULTS = 6;

const buildIndex = () =>
  categories.flatMap(category =>
    category.components.map(component => ({
      name: component.name,
      description: component.description,
      categoryName: category.name,
      number: component.number,
      component,
      path: component.path
    }))
  );

const INDEX = buildIndex();

export default function SearchDialog({ open, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    if (!keyword) return INDEX.slice(0, DEFAULT_RESULTS);

    return INDEX.filter(item =>
      [item.name, item.description, item.categoryName, item.number].some(value =>
        (value ?? '').toLowerCase().includes(keyword)
      )
    ).slice(0, MAX_RESULTS);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;

    triggerRef.current = document.activeElement;
    setQuery('');
    setActiveIndex(0);
    const timer = setTimeout(() => inputRef.current?.focus(), 0);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = previousOverflow;

      // 关闭后把焦点还给打开弹窗的按钮
      const trigger = triggerRef.current;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const active = listRef.current?.querySelector('.search-item.is-active');
    active?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  // 键盘上下选择时预热目标组件，Enter 后少一次模块下载
  useEffect(() => {
    const target = results[activeIndex]?.component;
    if (target) prefetchComponent(target);
  }, [results, activeIndex]);

  if (!open) return null;

  const go = item => {
    if (!item) return;
    onClose();
    navigate(item.path);
  };

  const onKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    // 焦点陷阱：Tab 只在弹窗内循环
    if (event.key === 'Tab') {
      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = [...dialog.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')].filter(
        element => !element.disabled && element.getClientRects().length > 0
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(index => (results.length === 0 ? 0 : (index + 1) % results.length));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(index => (results.length === 0 ? 0 : (index - 1 + results.length) % results.length));
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      go(results[activeIndex]);
    }
  };

  return (
    <div className="search-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="search-dialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="搜索组件"
        onMouseDown={event => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="search-input-row">
          <Search size={15} />
          <input
            ref={inputRef}
            className="search-input"
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[activeIndex] ? `search-option-${activeIndex}` : undefined}
            value={query}
            placeholder="搜索组件名、编号、描述或分类…"
            aria-label="搜索组件"
            onChange={event => setQuery(event.target.value)}
          />
          <kbd className="search-kbd">Esc</kbd>
        </div>

        <div className="search-list" ref={listRef} role="listbox" id="search-results" aria-label="搜索结果">
          <span className="sr-only" aria-live="polite">
            找到 {results.length} 个结果
          </span>
          {results.length === 0 && <p className="search-empty">没有匹配的组件，换个关键词试试。</p>}

          {results.map((item, index) => (
            <button
              key={item.path}
              id={`search-option-${index}`}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              className={`search-item${index === activeIndex ? ' is-active' : ''}`}
              onClick={() => go(item)}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <span className="search-item-main">
                <span className="search-item-name">
                  {item.number && <span className="search-item-no">{item.number}</span>}
                  {item.number && ' '}
                  {item.name}
                </span>
                <span className="search-item-desc">{item.description}</span>
              </span>
              <span className="search-item-cat">{item.categoryName}</span>
            </button>
          ))}
        </div>

        <div className="search-foot">
          <span>
            <kbd className="search-kbd">↑</kbd>
            <kbd className="search-kbd">↓</kbd> 选择
          </span>
          <span>
            <kbd className="search-kbd">
              <CornerDownLeft size={10} />
            </kbd>
            打开
          </span>
        </div>
      </div>
    </div>
  );
}
