import MediaDock from './MediaDock';
import { useImageLibrary } from './useImageLibrary';

/** 首页缩略展示：面板本体 */
export default function MediaDockPreview() {
  const library = useImageLibrary();

  return (
    <div
      style={{
        position: 'relative',
        width: 240,
        height: 150,
        borderRadius: 12,
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #14141f 0%, #05050a 100%)'
      }}
    >
      <MediaDock
        images={library.images}
        onAdd={library.addFiles}
        onRemove={library.removeImage}
        onClear={library.clearImages}
        cellSize={44}
      />
    </div>
  );
}
