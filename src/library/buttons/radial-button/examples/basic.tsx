import RadialButton from '../RadialButton';

/** 点击中心钮展开四片社交入口；指针靠近会有磁吸与倾斜 */
export default function RadialButtonBasic() {
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        height: 300,
        borderRadius: 14,
        background: 'radial-gradient(circle at 50% 40%, #f8f8f9 0%, #e9e9ea 55%, #dfdfe1 100%)'
      }}
    >
      <RadialButton />
    </div>
  );
}
