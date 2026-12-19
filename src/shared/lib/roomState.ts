import type { RoomState } from '@/shared/protocol';

interface RoomStateRules {
  label: string;
  canStart: boolean;
  counting: boolean;
  racing: boolean;
  ranked: boolean;
}

const RULES: Record<RoomState, RoomStateRules> = {
  waiting: { label: 'ждут старта', canStart: true, counting: false, racing: false, ranked: false },
  countdown: { label: 'начинают', canStart: false, counting: true, racing: false, ranked: false },
  racing: { label: 'кричат', canStart: false, counting: false, racing: true, ranked: false },
  finished: { label: 'ждут реванша', canStart: true, counting: false, racing: false, ranked: true },
};

export const getRoomStateRules = (state: RoomState): RoomStateRules => RULES[state];
