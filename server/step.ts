const FASTEST_RACE_S = 20;
const STREAK_MAX_S = 3;
const SPEED = { base: 0.25, loud: 0.375, streak: 0.375 };

export interface Runner {
  level: number;
  streak: number;
  pos: number;
}

export function step(runner: Runner, dt: number): void {
  const screaming = runner.level > 0;
  const streak = runner.streak + (screaming ? dt : -dt * 6);
  runner.streak = Math.min(STREAK_MAX_S, Math.max(0, streak));
  if (!screaming) return;
  const speed = SPEED.base + SPEED.loud * runner.level + SPEED.streak * (runner.streak / STREAK_MAX_S);
  runner.pos += (speed * dt) / FASTEST_RACE_S;
}
