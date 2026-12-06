import { useState } from 'react';

import EmitSpeedControl, { EMIT_SPEED_DEFAULT } from './EmitSpeedControl';

/** 首页缩略展示：面板本体，交互保持可用 */
export default function EmitSpeedControlPreview() {
  const [emitSpeed, setEmitSpeed] = useState<number>(EMIT_SPEED_DEFAULT);

  return <EmitSpeedControl value={emitSpeed} onChange={setEmitSpeed} />;
}
