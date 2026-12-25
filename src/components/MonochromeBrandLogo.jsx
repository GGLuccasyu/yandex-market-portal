import { withBase } from '../site-path.js';

export function MonochromeBrandLogo({ variant = 'on-dark' }) {
  const isLight = variant === 'on-light';
  const src = withBase(
    isLight
      ? '/assets/brand/yandex-market-logo-light.svg'
      : '/assets/brand/yandex-market-logo-dark.svg'
  );

  return (
    <img
      className="sh-brand-logo"
      src={src}
      width="166"
      height="34"
      alt="Yandex Market for sellers"
      draggable={false}
    />
  );
}
