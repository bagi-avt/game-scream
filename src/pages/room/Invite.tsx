import { useRef } from 'react';

import { QRCodeSVG } from 'qrcode.react';

import { buttonStyle, primaryButtonStyle } from '@/shared/styles/components';
import { colors } from '@/shared/styles/global';

import { inviteStyle, inviteTitleStyle, qrStyle } from './style';

interface InviteProps {
  notify: (text: string) => void;
}

export function Invite({ notify }: InviteProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  const share = async () => {
    dialog.current?.close();
    try {
      if (navigator.share) return await navigator.share({ title: document.title, url: location.href });
      await navigator.clipboard.writeText(location.href);
      notify('Ссылка скопирована');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      notify('Скопируй адрес страницы и отправь друзьям');
    }
  };

  return (
    <>
      <button css={buttonStyle} onClick={() => dialog.current?.showModal()}>
        Позвать друзей
      </button>
      <dialog ref={dialog} css={inviteStyle} closedby="any" aria-labelledby="invite-title">
        <h2 id="invite-title" css={inviteTitleStyle}>
          Наведи камеру и входи в игру
        </h2>
        <QRCodeSVG
          css={qrStyle}
          value={location.href}
          marginSize={4}
          fgColor={colors.ink}
          bgColor={colors.white}
          title="QR-код сессии"
        />
        <button css={primaryButtonStyle} onClick={share}>
          Поделиться ссылкой
        </button>
        <button css={buttonStyle} onClick={() => dialog.current?.close()}>
          Закрыть
        </button>
      </dialog>
    </>
  );
}
