import Galaxy from '../Galaxy';

/** disableAnimation：只渲染一帧静态星空，适合低动态偏好或性能敏感场景 */
export default function GalaxyStatic() {
  return (
    <div style={{ width: '100%', height: 280, borderRadius: 14, overflow: 'hidden', background: '#05070c' }}>
      <Galaxy
        transparent
        backgroundColor="#05070c"
        dpr={1}
        density={1.1}
        layers={3}
        starSize={1}
        twinkleIntensity={0}
        glowIntensity={0.4}
        mouseInteraction={false}
        disableAnimation
      />
    </div>
  );
}
