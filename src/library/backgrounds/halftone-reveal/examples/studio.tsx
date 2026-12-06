import { useState } from 'react';

import HalftoneReveal from '../HalftoneReveal';
import ImageUploader from '../../../inputs/image-uploader/ImageUploader';

const DEFAULT_SRC = '/halftone/halftone.png';

/** 与 Image Uploader 组合：换底图、调尺寸、恢复默认重建画布 */
export default function HalftoneRevealStudio() {
  const [src, setSrc] = useState(DEFAULT_SRC);
  const [scale, setScale] = useState(100);
  const [resetKey, setResetKey] = useState(0);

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
          flex: '1 1 320px',
          minWidth: 260,
          height: 380,
          borderRadius: 14,
          overflow: 'hidden',
          background: '#120f17'
        }}
      >
        <HalftoneReveal
          key={resetKey}
          src={src}
          fit="contain"
          imageScale={scale / 100}
          draggable
          mode="mono"
          inkColor="#f4f1ea"
          paperColor="#120f17"
          revealRadius={170}
          linger={1.4}
        />
      </div>

      <ImageUploader
        src={src}
        defaultSrc={DEFAULT_SRC}
        scale={scale}
        onSelect={setSrc}
        onScaleChange={setScale}
        onReset={() => setResetKey(key => key + 1)}
      />
    </div>
  );
}
