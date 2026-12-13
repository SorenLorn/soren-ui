/** 首页缩略图：使用 LeiBox 海报，避免列表页同时挂载大量 Canvas / WebGL 实例。 */
export default function Preview() {
  return (
    <img
      src="/leibox/liquid-glass-slide-to-confirm.webp"
      alt=""
      loading="lazy"
      decoding="async"
      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }}
    />
  );
}
