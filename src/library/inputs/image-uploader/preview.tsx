import { useState } from 'react';

import ImageUploader from './ImageUploader';

const DEFAULT_SRC = '/halftone/halftone.png';

/** 首页缩略展示：整块面板等比缩小放进卡片 */
export default function ImageUploaderPreview() {
  const [src, setSrc] = useState(DEFAULT_SRC);
  const [scale, setScale] = useState(100);

  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        width: 240,
        height: 150,
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #141019 0%, #08060c 100%)'
      }}
    >
      <div style={{ width: 280, transform: 'scale(0.48)', transformOrigin: 'center' }}>
        <ImageUploader
          src={src}
          defaultSrc={DEFAULT_SRC}
          scale={scale}
          onSelect={setSrc}
          onScaleChange={setScale}
        />
      </div>
    </div>
  );
}
