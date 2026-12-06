import { useEffect, useRef, useState } from 'react';

import YellowRobin from '../YellowRobin';

/** 点击后进入加载态，完成时短暂显示成功对勾，再回到默认态 */
export default function YellowRobinFlow() {
  const [phase, setPhase] = useState<'idle' | 'loading' | 'success'>('idle');
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => timers.current.forEach(timer => window.clearTimeout(timer));
  }, []);

  const run = () => {
    if (phase !== 'idle') return;

    setPhase('loading');
    timers.current.push(
      window.setTimeout(() => {
        setPhase('success');
        timers.current.push(window.setTimeout(() => setPhase('idle'), 1400));
      }, 900)
    );
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <YellowRobin
        loading={phase === 'loading'}
        success={phase === 'success'}
        successLabel="Added"
        onClick={run}
      >
        All products
      </YellowRobin>
    </div>
  );
}
