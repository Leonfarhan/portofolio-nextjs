import type { CSSProperties } from 'react';
import styles from './RollText.module.css';

type RollTextProps = {
  children: string;
  hoverColor?: string;
};

export function RollText({ children, hoverColor }: RollTextProps) {
  const style = hoverColor ? ({ '--roll-hover': hoverColor } as CSSProperties) : undefined;
  return (
    <span className={styles.mask} style={style}>
      <span className={styles.inner}>
        <span>{children}</span>
        <span className={styles.clone} aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );
}
