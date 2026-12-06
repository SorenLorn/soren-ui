import type { ButtonHTMLAttributes, ReactNode } from 'react';

import './JellyButton.css';

export interface JellyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 按钮文案，默认 Jelly Button */
  children?: ReactNode;
}

/**
 * 果冻按钮：毛玻璃胶囊，悬停时整体轻微放大，按下时玻璃与文字分别垂直压缩。
 * 文字单独一层，避免和毛玻璃一起缩放导致发虚；需要彩色背景才能看出玻璃质感。
 */
export default function JellyButton({
  children = 'Jelly Button',
  className = '',
  type = 'button',
  ...rest
}: JellyButtonProps) {
  return (
    <button type={type} className={`jbtn${className ? ` ${className}` : ''}`} {...rest}>
      <span className="jbtn__jelly" aria-hidden="true">
        <span className="jbtn__bg" />
      </span>
      <span className="jbtn__label">{children}</span>
    </button>
  );
}
