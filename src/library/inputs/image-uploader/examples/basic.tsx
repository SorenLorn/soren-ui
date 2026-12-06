import { useState } from 'react';

import ImageUploader from '../ImageUploader';

const DEFAULT_SRC = '/halftone/halftone.png';

/** 受控用法：底图与尺寸都放在外部 state，左侧实时预览 */
export default function ImageUploaderBasic() {
  const [src, setSrc] = useState(DEFAULT_SRC);
  const [scale, setScale] = useState(100);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        width: '100%'
      }}
    >
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          width: 200,
          height: 200,
          borderRadius: 14,
          overflow: 'hidden',
          background: '#120f17'
        }}
      >
        <img
          src={src}
          alt="当前底图"
          style={{ width: `${scale}%`, maxHeight: '100%', objectFit: 'contain' }}
        />
      </div>

      <ImageUploader
        src={src}
        defaultSrc={DEFAULT_SRC}
        scale={scale}
        onSelect={setSrc}
        onScaleChange={setScale}
      />
    </div>
  );
}
