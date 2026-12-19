import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  addEventListener('hashchange', onChange);
  return () => removeEventListener('hashchange', onChange);
};

export const useHash = () => useSyncExternalStore(subscribe, () => location.hash.slice(1));
