import { useState } from 'react';

import EmitSpeedControl, { EMIT_SPEED_DEFAULT } from '../EmitSpeedControl';

export default function EmitSpeedControlBasic() {
  const [emitSpeed, setEmitSpeed] = useState<number>(EMIT_SPEED_DEFAULT);

  return (
    <EmitSpeedControl value={emitSpeed} onChange={setEmitSpeed} />
  );
}
