import type { CSSProperties } from 'react';

import RadialButton from './RadialButton';

/** 首页缩略展示：缩小卡片与偏移，直接展开 */
export default function RadialButtonPreview() {
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        width: 240,
        height: 150,
        background: 'radial-gradient(circle at 50% 40%, #f8f8f9 0%, #e9e9ea 55%, #dfdfe1 100%)'
      }}
    >
      <RadialButton
        defaultOpen
        offset={34}
        style={{ '--rbtn-card': '54px', '--rbtn-corner': '54px' } as CSSProperties}
      />
    </div>
  );
}
