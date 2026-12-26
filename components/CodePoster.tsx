import { useId } from 'react';
import styles from './CodePoster.module.css';

type CodePosterProps = {
  title: string;
  code: string;
  tag?: string;
  compact?: boolean;
  alt?: string;
};

export function CodePoster({ title, code, tag, compact = false, alt }: CodePosterProps) {
  const uid = useId().replace(/:/g, '');
  const captionId = `code-caption-${uid}`;

  return (
    <figure className={compact ? `${styles.card} ${styles.compact}` : styles.card} aria-label={alt ?? title}>
      <figcaption id={captionId} className={styles.header}>
        <span>{title}</span>
        {tag ? <span>{tag}</span> : null}
      </figcaption>
      <pre
        className={styles.code}
        {...(compact ? {} : { role: 'region', 'aria-labelledby': captionId, tabIndex: 0 })}
      >
        <code>{code}</code>
      </pre>
    </figure>
  );
}
