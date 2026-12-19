import { useLayoutEffect, useRef } from 'react';

export function useCssVars<T extends HTMLElement>(vars: Record<`--${string}`, number>) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    for (const [name, value] of Object.entries(vars)) ref.current?.style.setProperty(name, String(value));
  });
  return ref;
}
