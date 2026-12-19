import { useEffect, useState } from 'react';

import { countdownStyle } from './style';

const secondsTo = (deadline: number) => Math.max(1, Math.ceil((deadline - performance.now()) / 1000));

export function Countdown({ deadline }: { deadline: number }) {
  const [seconds, setSeconds] = useState(() => secondsTo(deadline));

  useEffect(() => {
    const timer = setInterval(() => setSeconds(secondsTo(deadline)), 100);
    return () => clearInterval(timer);
  }, [deadline]);

  return <p css={countdownStyle}>{seconds}</p>;
}
