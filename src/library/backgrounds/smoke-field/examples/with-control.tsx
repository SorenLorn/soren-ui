import { useState } from 'react';

import SmokeField from '../SmokeField';
import EmitSpeedControl, { EMIT_SPEED_DEFAULT } from '../../../inputs/emit-speed-control/EmitSpeedControl';

/** 背景 + 出雾速度面板：与原项目首页一致的组合用法 */
export default function SmokeFieldWithControl() {
  const [emitSpeed, setEmitSpeed] = useState<number>(EMIT_SPEED_DEFAULT);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 340,
        borderRadius: 14,
        overflow: 'hidden',
        background: '#05040a'
      }}
    >
      <SmokeField emitSpeed={emitSpeed} depth={1} />

      <div style={{ position: 'absolute', right: 14, bottom: 14 }}>
        <EmitSpeedControl value={emitSpeed} onChange={setEmitSpeed} />
      </div>
    </div>
  );
}
