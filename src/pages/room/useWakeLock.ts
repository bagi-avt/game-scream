import { useEffect } from 'react';

export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const lock = navigator.wakeLock?.request('screen').catch(() => null);
    return () => void lock?.then((sentinel) => sentinel?.release());
  }, [active]);
}
