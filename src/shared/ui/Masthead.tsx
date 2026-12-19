import { Scream } from './Scream';
import { logoStyle, titleStyle } from './style';

const LOGO = Array.from({ length: 9 }, (_, i) => 0.2 + i * 0.1);

export function Masthead() {
  return (
    <>
      <Scream css={logoStyle} heights={LOGO} />
      <h1 css={titleStyle}>Кто кого перекричит</h1>
    </>
  );
}
