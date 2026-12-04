'use client';

import { Loader2 } from 'lucide-react';
import { MouseEvent, useEffect, useState } from 'react';

import ProductHuntMark from '@/components/ui/ProductHuntMark';
import { ICON_SIZE_PX, getButtonClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TSignInButtonProps = {
  loginPath: string;
};

const PAGE_SHOW_EVENT = 'pageshow';
const PRIMARY_MOUSE_BUTTON = 0;
const SIGN_IN_LABEL = 'Sign in with Product Hunt';
const REDIRECTING_LABEL = 'Opening Product Hunt...';
const SIGN_IN_BUTTON_CLASS = cn(getButtonClass('accent'), 'w-full');
const REDIRECTING_CLASS = 'cursor-not-allowed brightness-90 active:scale-100';
const SPINNER_CLASS = 'animate-spin';
const MARK_CLASS = 'shrink-0';

const isModifiedClick = (event: MouseEvent<HTMLAnchorElement>): boolean =>
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey ||
  event.button !== PRIMARY_MOUSE_BUTTON;

const SignInButton = ({ loginPath }: TSignInButtonProps) => {
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    const resetRedirecting = (event: PageTransitionEvent) => {
      if (event.persisted) setIsRedirecting(false);
    };
    window.addEventListener(PAGE_SHOW_EVENT, resetRedirecting);
    return () => window.removeEventListener(PAGE_SHOW_EVENT, resetRedirecting);
  }, []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isModifiedClick(event)) return;
    if (isRedirecting) {
      event.preventDefault();
      return;
    }
    setIsRedirecting(true);
  };

  return (
    <a
      href={loginPath}
      onClick={handleClick}
      aria-disabled={isRedirecting}
      className={cn(SIGN_IN_BUTTON_CLASS, isRedirecting && REDIRECTING_CLASS)}
    >
      {isRedirecting ? (
        <>
          <Loader2 size={ICON_SIZE_PX.md} aria-hidden='true' className={SPINNER_CLASS} />
          <span>{REDIRECTING_LABEL}</span>
        </>
      ) : (
        <>
          <ProductHuntMark size={ICON_SIZE_PX.lg} className={MARK_CLASS} />
          <span>{SIGN_IN_LABEL}</span>
        </>
      )}
    </a>
  );
};

export default SignInButton;
