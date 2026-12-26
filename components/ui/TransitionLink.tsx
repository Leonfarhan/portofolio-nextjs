'use client';

import Link, { type LinkProps } from 'next/link';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { usePortfolio } from '@/components/layout/PortfolioProvider';

type TransitionLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    transitionLabel?: string;
    children: ReactNode;
  };

export function TransitionLink({
  href,
  transitionLabel,
  onClick,
  target,
  children,
  ...rest
}: TransitionLinkProps) {
  const { navigateTo } = usePortfolio();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (target === '_blank') return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const url = typeof href === 'string' ? href : href.pathname ?? '/';
    if (/^(https?:|mailto:|tel:)/.test(url)) return;

    event.preventDefault();
    navigateTo(url, transitionLabel);
  };

  return (
    <Link href={href} target={target} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
