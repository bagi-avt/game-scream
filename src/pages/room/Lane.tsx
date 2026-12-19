import { CELLS, type Run } from '@/shared/lib/gameState';
import { useCssVars } from '@/shared/lib/useCssVars';
import type { PlayerView } from '@/shared/protocol';
import { Scream } from '@/shared/ui/Scream';

import {
  faceStyle,
  laneStyle,
  looseLaneStyle,
  loosePlaceStyle,
  looseRunStyle,
  mineLaneStyle,
  mineNameStyle,
  mouthStyle,
  mutedNameStyle,
  nameStyle,
  pathStyle,
  placeStyle,
  runStyle,
  trailStyle,
} from './style';

interface LaneProps {
  player: PlayerView;
  run: Run | undefined;
  mine: boolean;
  crowded: boolean;
}

export function Lane({ player, run, mine, crowded }: LaneProps) {
  const lane = useCssVars<HTMLLIElement>({ '--pos': run?.pos ?? 0, '--level': run?.level ?? 0 });

  return (
    <li ref={lane} css={[laneStyle, mine && mineLaneStyle, !crowded && looseLaneStyle]}>
      <span css={[nameStyle, mine && mineNameStyle, !player.mic && mutedNameStyle]}>
        {player.mic ? player.nick : `🔇 ${player.nick}`}
      </span>
      <span css={[placeStyle, !crowded && loosePlaceStyle]}>{player.place || null}</span>
      <div css={[runStyle, !crowded && looseRunStyle]}>
        <div css={pathStyle}>
          <Scream css={trailStyle} heights={run?.marks ?? []} cells={CELLS} />
          <div css={faceStyle} aria-hidden="true">
            <i css={mouthStyle} />
          </div>
        </div>
      </div>
    </li>
  );
}
