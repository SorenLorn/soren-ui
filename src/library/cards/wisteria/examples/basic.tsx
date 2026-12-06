import Wisteria from '../Wisteria';

/** 完整交互：点击展开文件卡、把文件拖进夜空、长按封面起风 */
export default function WisteriaBasic() {
  return (
    <div style={{ width: '100%', height: 460, borderRadius: 14, overflow: 'hidden' }}>
      <Wisteria />
    </div>
  );
}
