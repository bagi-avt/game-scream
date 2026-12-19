import { memo } from 'react';

const LETTER = 'M0 1 .3 0H.7L1 1H.73L.67.78H.33L.27 1ZM.39.56H.61L.5.17Z';

interface ScreamProps {
  heights: number[];
  className?: string;
}

export const Scream = memo(function Scream({ heights, className }: ScreamProps) {
  return (
    <svg className={className} viewBox={`0 0 ${heights.length} 1`} preserveAspectRatio="none" aria-hidden="true">
      {heights.map((height, i) => (
        <path
          key={i}
          d={LETTER}
          fillRule="evenodd"
          transform={`translate(${i + 0.03} ${(1 - height) / 2}) scale(.94 ${height})`}
        />
      ))}
    </svg>
  );
});
