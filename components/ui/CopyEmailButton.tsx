'use client';

import { useEffect, useId, type CSSProperties } from 'react';
import { site } from '@/data/site';
import styles from './CopyEmailButton.module.css';

const copyTimers = new WeakMap<Element, number>();
let lastMessage = '';
let listenerInstalled = false;

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function report(button: HTMLButtonElement, ok: boolean) {
  const tip = button.nextElementSibling;
  const prev = copyTimers.get(button);
  if (prev) window.clearTimeout(prev);
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? 'COPIED' : 'COPY FAILED';
  if (message === lastMessage) message += '\u00A0';
  lastMessage = message;

  if (tip) tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => {
    if (tip) tip.textContent = message;
  });

  copyTimers.set(
    button,
    window.setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (tip) tip.textContent = '';
    }, 1800),
  );
}

async function copyFromTarget(button: HTMLButtonElement, target: HTMLElement) {
  const text = (target.textContent ?? '').trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    report(button, true);
  } catch {
    if (legacyCopy(text)) report(button, true);
    else report(button, false);
  }
}

function installCopyListener() {
  if (listenerInstalled || typeof window === 'undefined') return;
  listenerInstalled = true;

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        const cmdEvent = event as Event & { command?: string; source?: Element; target?: Element };
        if (cmdEvent.command !== '--copy') return;
        const button = cmdEvent.source;
        const target = cmdEvent.target;
        if (button instanceof HTMLButtonElement && target instanceof HTMLElement) {
          void copyFromTarget(button, target);
        }
      },
      true,
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const el = event.target instanceof Element ? event.target.closest('button[command="--copy"]') : null;
      if (!(el instanceof HTMLButtonElement)) return;
      const targetId = el.getAttribute('commandfor');
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) void copyFromTarget(el, target);
    });
  }
}

type CopyEmailButtonProps = {
  tone?: 'on-vermilion' | 'on-chalk' | 'on-dark';
  className?: string;
};

export function CopyEmailButton({ tone = 'on-vermilion', className }: CopyEmailButtonProps) {
  const uid = useId().replace(/:/g, '');
  const targetId = `copy-email-${uid}`;

  useEffect(() => {
    installCopyListener();
  }, []);

  const toneVars: CSSProperties =
    tone === 'on-chalk'
      ? ({ '--hover-color': '#c23900', '--tip-bg': '#08080a', '--tip-fg': '#ff5500' } as CSSProperties)
      : tone === 'on-dark'
        ? ({ '--hover-color': '#ff5500', '--tip-bg': '#ff5500', '--tip-fg': '#08080a' } as CSSProperties)
        : ({ '--hover-color': '#08080a', '--tip-bg': '#08080a', '--tip-fg': '#f3f1ec' } as CSSProperties);

  const commandAttrs = {
    command: '--copy',
    commandfor: targetId,
  } as Record<string, string>;

  return (
    <span className={className ? `${styles.wrap} ${className}` : styles.wrap} style={toneVars}>
      <span id={targetId} className={styles.source}>
        {site.email}
      </span>
      <button type="button" className={styles.button} {...commandAttrs}>
        {site.emailDisplay}
      </button>
      <span className={styles.tip} role="status" />
    </span>
  );
}
