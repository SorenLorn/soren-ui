import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

async function writeToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* 回退到 execCommand */
    }
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  document.body.removeChild(area);
}

/**
 * text 可直接传字符串；也可以传 getText（异步取文本，用于按需加载的示例源码）。
 */
export default function CopyButton({ text, getText, label = 'Copy code', variant = 'default', title, onPrefetch }) {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    if (busy) return;

    let value = text;
    if (value == null && getText) {
      setBusy(true);
      try {
        value = await getText();
      } finally {
        setBusy(false);
      }
    }

    if (!value) return;
    await writeToClipboard(value);
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 2000);
  };

  return (
    <button
      type="button"
      className={`sp-copy${variant === 'ghost' ? ' sp-copy--ghost' : ''}${done ? ' is-done' : ''}`}
      onClick={handleCopy}
      onPointerEnter={onPrefetch}
      onFocus={onPrefetch}
      title={title}
      aria-live="polite"
      aria-busy={busy}
    >
      {done ? <Check size={13} /> : <Copy size={13} />}
      <span>{done ? 'Copied' : busy ? '…' : label}</span>
    </button>
  );
}
