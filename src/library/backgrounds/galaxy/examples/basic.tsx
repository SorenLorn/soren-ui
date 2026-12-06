import Galaxy from '../Galaxy';

export default function GalaxyBasic() {
  return (
    <div style={{ width: '100%', height: 320, borderRadius: 14, overflow: 'hidden', background: '#05070c' }}>
      <Galaxy
        transparent
        backgroundColor="#05070c"
        opacity={0.9}
        dpr={1.5}
        density={1.35}
        layers={4}
        starSpeed={0.34}
        speed={0.6}
        starSize={1.15}
        glowIntensity={0.5}
        saturation={0.34}
        twinkleIntensity={0.3}
        rotationSpeed={0.04}
        hueShift={150}
        flareIntensity={0.8}
        starColors={['#ffffff', '#dce7ff', '#c6d6ff', '#ffe9f4']}
        mouseInteraction
        intro
      />
    </div>
  );
}
