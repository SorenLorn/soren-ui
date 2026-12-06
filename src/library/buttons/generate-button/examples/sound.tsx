import GenerateButton from '../GenerateButton';

/** 打开音效：悬停与点击各有一段 WebAudio 合成音，可自定义文案与图标 */
export default function GenerateButtonSound() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <GenerateButton sound>Generate</GenerateButton>
    </div>
  );
}
