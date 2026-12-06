import JellyButton from '../JellyButton';

const BACKDROP =
  'radial-gradient(42% 50% at 60% 40%, rgba(255,120,180,.85) 0%, rgba(255,120,180,0) 70%),' +
  'radial-gradient(46% 44% at 38% 60%, rgba(90,170,255,.85) 0%, rgba(90,170,255,0) 70%),' +
  'radial-gradient(55% 55% at 52% 12%, rgba(255,195,120,.55) 0%, rgba(255,195,120,0) 70%),' +
  'radial-gradient(60% 60% at 82% 86%, rgba(110,250,210,.4) 0%, rgba(110,250,210,0) 70%),' +
  'linear-gradient(155deg, #24115a 0%, #4a2a8c 35%, #8c3d86 65%, #c95f86 100%)';

/** 毛玻璃需要彩色背景；按下时玻璃与文字分别压扁 */
export default function JellyButtonBasic() {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        width: '100%',
        height: 260,
        borderRadius: 14,
        backgroundImage: BACKDROP
      }}
    >
      <JellyButton />
      <JellyButton disabled />
    </div>
  );
}
