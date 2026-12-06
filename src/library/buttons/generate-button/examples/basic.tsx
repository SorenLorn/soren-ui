import GenerateButton from '../GenerateButton';

/** 默认态与禁用态；悬停会转成紫色渐变并浮起 */
export default function GenerateButtonBasic() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <GenerateButton />
      <GenerateButton disabled />
    </div>
  );
}
