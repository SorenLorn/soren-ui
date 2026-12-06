import SmokeField from '../SmokeField';

export default function SmokeFieldBasic() {
  return (
    <div style={{ width: '100%', height: 320, borderRadius: 14, overflow: 'hidden', background: '#05040a' }}>
      <SmokeField emitSpeed={1} depth={1} />
    </div>
  );
}
