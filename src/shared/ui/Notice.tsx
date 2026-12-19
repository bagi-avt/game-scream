import { useEffect } from 'react';

import { noticeStyle } from './style';

const SHOW_MS = 4000;

interface NoticeProps {
  lost: boolean;
  notice: { text: string } | null;
  onDismiss: () => void;
}

export function Notice({ lost, notice, onDismiss }: NoticeProps) {
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(onDismiss, SHOW_MS);
    return () => clearTimeout(timer);
  }, [notice, onDismiss]);

  const text = lost ? 'Связь пропала, подключаемся снова' : notice?.text;
  return text ? (
    <p css={noticeStyle} role="alert">
      {text}
    </p>
  ) : null;
}
