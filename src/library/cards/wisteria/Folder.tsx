import {
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent
} from 'react';

import './Folder.css';

/** 长按判定：按住玻璃面板 260ms 起风，鼠标 / 触摸 / 触控笔统一走 Pointer Events */
export const HOLD_MS = 260;

export interface FolderProps {
  files: { id: number; name: string }[];
  total: number;
  font: 'A' | 'B' | 'C';
  dragging: boolean;
  open: boolean;
  onToggle: () => void;
  onRemove: (id: number) => void;
  onWind: (active: boolean) => void;
}

/** 手写体字标：保留曲线而不是换成系统手写字体，缺少对应字体时笔画也不会塌 */
function WisteriaScript() {
  return (
    <svg className="wf-script" viewBox="215 388 460 99" aria-label="Wisteria" role="img">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path
          strokeWidth="2.4"
          d="M238 466 C202 475 228 434 256 419 C277 407 302 402 314 407 C330 414 302 440 293 453 C276 477 306 468 322 450 L345 422 C331 441 322 466 337 467 C356 469 379 428 400 410 C428 385 454 389 429 417"
        />
        <path
          strokeWidth="2.15"
          d="M401 437 C394 445 376 459 384 464 C390 469 406 456 417 446 M413 429 l5 -3 M411 454 C421 449 437 430 439 433 C441 435 433 439 432 442 C426 448 438 449 433 458 C428 467 412 471 412 466 C411 458 441 449 467 444 M495 420 C480 431 449 458 459 466 C466 471 488 459 501 447"
        />
        <path
          strokeWidth="1.95"
          d="M394 431 C401 414 432 418 458 425 C489 433 517 438 521 423 M497 453 C509 452 530 443 529 438 C527 432 508 438 499 449 C484 467 500 471 516 464 C537 455 553 432 560 426 C559 431 548 438 550 442 C553 446 563 443 568 441 C562 452 534 477 549 481 C555 483 563 481 575 473 M592 439 C585 446 565 463 575 465 C583 469 601 455 609 448 M598 429 l5 -3"
        />
        <path
          strokeWidth="2.15"
          d="M643 441 C646 428 624 433 611 444 C598 454 595 465 605 465 C618 465 631 449 640 442 C637 448 623 464 632 465 C643 469 660 453 669 447"
        />
      </g>
      <g fill="currentColor" opacity=".92">
        <path d="M314 406 C337 412 296 446 291 460 C288 467 294 467 299 466 C277 473 291 454 298 445 C310 429 328 412 314 406Z M346 420 C340 431 332 446 332 457 Q330 469 342 466 C325 475 326 459 329 449 Q335 431 341 421Z M427 397 C411 398 390 421 376 441 C364 457 349 469 341 468 C355 464 364 451 374 438 C393 412 414 394 427 397Z M403 436 Q398 445 389 454 Q379 466 389 465 C373 469 382 457 389 450Z M495 420 Q485 434 470 449 Q450 469 468 467 C446 473 457 457 467 446Z M526 435 Q511 437 500 451 Q487 468 506 467 C483 470 491 455 501 445 Q515 432 526 435Z M568 441 C559 454 537 481 556 481 C534 488 543 469 555 456Z M594 438 Q586 450 577 458 Q570 467 582 465 C567 471 566 463 575 454Z M644 435 Q625 431 609 451 Q596 468 609 464 C592 472 596 457 605 447 C619 432 635 429 644 435Z" />
      </g>
    </svg>
  );
}

/** 花押：封面与文件卡共用的紫藤小禁标 */
function FlowerSeal() {
  return (
    <svg className="wf-seal" viewBox="0 0 32 55" aria-hidden="true">
      <path d="M1.5 3 Q14 1 30 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i} fill="currentColor">
          <ellipse
            cx={9.3 + i * 0.92}
            cy={10 + i * 7.5}
            rx={5 - i * 0.67}
            ry={3.5 - i * 0.39}
            transform={`rotate(10 ${9.3 + i * 0.92} ${10 + i * 7.5})`}
          />
          <ellipse
            cx={22 - i * 0.92}
            cy={10.6 + i * 7.5}
            rx={5 - i * 0.67}
            ry={3.5 - i * 0.39}
            transform={`rotate(-9 ${22 - i * 0.92} ${10.6 + i * 7.5})`}
          />
        </g>
      ))}
      <circle cx="15.9" cy="47" r="2" fill="currentColor" />
      <circle cx="15.9" cy="51.5" r="1.1" fill="currentColor" />
    </svg>
  );
}

/**
 * 玻璃文件夹：封面可点击展开扇形文件卡，长按面板交给上层起风。
 * 所有坐标都是 1000 × 760 舞台坐标，由 Wisteria 统一缩放。
 */
export default function Folder({ files, total, font, dragging, open, onToggle, onRemove, onWind }: FolderProps) {
  const id = useId();
  const frontRef = useRef<HTMLButtonElement>(null);
  const holdTimer = useRef<number | undefined>(undefined);
  const longPress = useRef(false);
  const windDown = useRef(false);
  const wind = useRef(onWind);
  wind.current = onWind;

  function release() {
    window.clearTimeout(holdTimer.current);
    if (!windDown.current) return;
    windDown.current = false;
    wind.current(false);
  }

  useEffect(() => {
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('blur', release);
      release();
    };
  }, []);

  function press(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    longPress.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      longPress.current = true;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      windDown.current = true;
      wind.current(true);
    }, HOLD_MS);
  }

  /** 悬停微倾斜：把指针位置换算成 ±7° / ±9° 的两轴旋转，写到 shell 的 CSS 变量上 */
  function aim(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === 'touch' || open) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const shell = event.currentTarget.parentElement;
    if (!shell) return;
    const clamp = (value: number) => Math.max(-1, Math.min(1, value));
    shell.style.setProperty('--wf-x', `${clamp(1 - ((event.clientY - bounds.top) * 2) / bounds.height) * 7}deg`);
    shell.style.setProperty('--wf-y', `${clamp(((event.clientX - bounds.left) * 2) / bounds.width - 1) * 9}deg`);
    shell.dataset.over = 'true';
  }

  function reset() {
    const shell = frontRef.current?.parentElement;
    if (!shell) return;
    shell.style.removeProperty('--wf-x');
    shell.style.removeProperty('--wf-y');
    delete shell.dataset.over;
  }

  const topFiles = files.slice(0, 9);

  return (
    <div className={`wf-shell${open ? ' wf-open' : ''}`}>
      <div className="wf-back" aria-hidden="true">
        <svg viewBox="0 0 472 357" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`${id}-backing`} x2=".25" y2="1" gradientUnits="objectBoundingBox">
              <stop stopColor="#615969" stopOpacity=".76" />
              <stop offset=".38" stopColor="#52485f" stopOpacity=".55" />
              <stop offset="1" stopColor="#55496b" stopOpacity=".36" />
            </linearGradient>
          </defs>
          <path
            d="M0 21 Q0 0 21 0 H117 Q129 0 137 10 L148 24 Q153 31 169 31 H451 Q472 31 472 52 V333 Q472 357 450 357 H23 Q0 357 0 335Z"
            fill={`url(#${id}-backing)`}
          />
        </svg>
      </div>

      {/* 两层玻璃：细折射层 + 扩散层，扩散层的遮罩在花丛处透出更多折射 */}
      <div aria-hidden="true" className="wf-optic wf-refract" />
      <div aria-hidden="true" className="wf-optic wf-diffuse" />

      <button
        ref={frontRef}
        type="button"
        className={`wf-front${dragging ? ' wf-dragging' : ''}`}
        aria-label={open ? '合上紫藤文件夹' : '打开紫藤文件夹'}
        aria-expanded={open}
        aria-controls={`${id}-fan`}
        onPointerDown={press}
        onPointerUp={release}
        onLostPointerCapture={release}
        onPointerCancel={release}
        onPointerMove={aim}
        onPointerLeave={reset}
        onContextMenu={event => event.preventDefault()}
        onClick={event => {
          // 长按已经触发过起风，这次 click 不再折叠面板
          if (longPress.current && event.detail !== 0) {
            longPress.current = false;
            return;
          }
          reset();
          onToggle();
        }}
      >
        <span className={`wf-title wf-font-${font}`}>{font === 'A' ? <WisteriaScript /> : 'Wisteria'}</span>
        <span className="wf-caption">紫藤 · {total} 个文件</span>
        <FlowerSeal />
        {dragging && <span className="wf-prompt">松开，放进</span>}
      </button>

      <div className="wf-fan" id={`${id}-fan`} aria-label="文件卡片">
        {open &&
          topFiles.map((file, index) => {
            const angle = index - (topFiles.length - 1) / 2;
            const ext = file.name.includes('.') ? file.name.split('.').pop() : '';
            return (
              <article
                className="wf-card"
                key={file.id}
                style={
                  {
                    '--wf-a': `${angle * 6.25}deg`,
                    '--wf-shift': `${angle * 40}px`,
                    '--wf-low': `${angle * angle * 2.8}px`,
                    '--wf-delay': `${index * 27}ms`
                  } as CSSProperties
                }
              >
                <FlowerSeal />
                <em aria-hidden="true">{ext}</em>
                <span className="wf-name" title={file.name}>
                  {file.name}
                </span>
                <button
                  className="wf-delete"
                  type="button"
                  aria-label={`删除 ${file.name}`}
                  title={`删除 ${file.name}`}
                  onClick={() => onRemove(file.id)}
                >
                  ×
                </button>
              </article>
            );
          })}
      </div>
    </div>
  );
}
