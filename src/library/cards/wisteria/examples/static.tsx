import Wisteria from '../Wisteria';

const FILES = ['moss.mp4', 'fern.psd', 'dusk.wav', 'dew.tif', 'iris.svg'];

/** 静态模式：只画一帧，保留字标切换与文件夹开合，适合性能敏感场景 */
export default function WisteriaStatic() {
  return (
    <div style={{ width: '100%', height: 430, borderRadius: 14, overflow: 'hidden' }}>
      <Wisteria initialFiles={FILES} staticMode />
    </div>
  );
}
