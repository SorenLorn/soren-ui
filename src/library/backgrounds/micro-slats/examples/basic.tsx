import MicroSlats from '../MicroSlats';

export default function MicroSlatsBasic() {
  return (
    <div style={{ width: '100%', height: 320, borderRadius: 14, overflow: 'hidden' }}>
      <MicroSlats preset="swell" />
    </div>
  );
}
