import { CELLS, type Run } from '@/shared/lib/gameState';

import { graphAreaStyle, graphLineStyle, graphStyle } from './style';

export function ScreamGraph({ run }: { run: Run }) {
  const last = run.marks.at(-1);
  if (last === undefined) return null;

  const points = run.marks.map((height, i) => `L${i + 1} ${1 - height}`).join('');
  const line = `M0 1${points}L${run.pos * CELLS} ${1 - last}`;

  return (
    <svg css={graphStyle} viewBox={`0 0 ${CELLS} 1`} preserveAspectRatio="none" aria-hidden="true">
      <path css={graphAreaStyle} d={`${line}V1Z`} />
      <path css={graphLineStyle} d={line} />
    </svg>
  );
}
