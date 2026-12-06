import type { CSSProperties } from 'react';

import JellyButton from './JellyButton';

const BACKDROP =
  'radial-gradient(42% 50% at 60% 40%, rgba(255,120,180,.85) 0%, rgba(255,120,180,0) 70%),' +
  'radial-gradient(46% 44% at 38% 60%, rgba(90,170,255,.85) 0%, rgba(90,170,255,0) 70%),' +
  'radial-gradient(55% 55% at 52% 12%, rgba(255,195,120,.55) 0%, rgba(255,195,120,0) 70%),' +
  'linear-gradient(155deg, #24115a 0%, #4a2a8c 35%, #8c3d86 65%, #c95f86 100%)';

/** 首页缩略展示：必须带彩色底，毛玻璃才有东西可折射 */
export default function JellyButtonPreview() {
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        width: 240,
        height: 150,
        backgroundImage: BACKDROP
      }}
    >
      <JellyButton
        style={{ '--jbtn-width': '132px', '--jbtn-height': '48px', fontSize: 14 } as CSSProperties}
      />
    </div>
  );
}
