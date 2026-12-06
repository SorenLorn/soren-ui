import MediaDock from '../MediaDock';
import { useImageLibrary } from '../useImageLibrary';

/** 受控媒体库：图片列表与增删清空都由外部状态驱动 */
export default function MediaDockBasic() {
  const library = useImageLibrary();

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 300,
        borderRadius: 14,
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #14141f 0%, #05050a 100%)'
      }}
    >
      <MediaDock
        images={library.images}
        onAdd={library.addFiles}
        onRemove={library.removeImage}
        onClear={library.clearImages}
        cellSize={72}
      />
    </div>
  );
}
