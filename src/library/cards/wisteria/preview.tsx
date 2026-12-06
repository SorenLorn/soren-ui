import Wisteria from './Wisteria';

/**
 * 首页缩略展示：用 1000 × 760 的宿主舞台 + 0.28 倍缩放裁出文件夹与花冠，
 * 静态模式避免在卡片里跑动画循环。
 */
export default function WisteriaPreview() {
  return (
    <div
      style={{
        position: 'relative',
        width: 240,
        height: 150,
        overflow: 'hidden',
        background: '#04030a'
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 1000,
          height: 760,
          transform: 'translate(-50%, -50%) scale(0.28)'
        }}
      >
        <Wisteria staticMode />
      </div>
    </div>
  );
}
