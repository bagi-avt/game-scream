import { type SubmitEvent, useState } from 'react';

import { primaryButtonStyle } from '@/shared/styles/components';
import { narrowScreenStyle, screenStyle } from '@/shared/styles/global';
import { Masthead } from '@/shared/ui/Masthead';

import { nickFormStyle, nickInputStyle } from './style';

interface NickPageProps {
  initial: string;
  onSubmit: (nick: string) => void;
}

export function NickPage({ initial, onSubmit }: NickPageProps) {
  const [value, setValue] = useState(initial);

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  };

  return (
    <main css={[screenStyle, narrowScreenStyle]}>
      <Masthead />
      <form css={nickFormStyle} onSubmit={submit}>
        <label htmlFor="nick">Как тебя звать в игре?</label>
        <input
          id="nick"
          css={nickInputStyle}
          value={value}
          onChange={({ target }) => setValue(target.value)}
          maxLength={16}
          autoComplete="nickname"
          placeholder="Ник"
          required
          autoFocus
        />
        <button css={primaryButtonStyle}>Дальше</button>
      </form>
    </main>
  );
}
