import styles from './CodePoster.module.css';

type CodePosterProps = {
  title: string;
  code: string;
  tag?: string;
  compact?: boolean;
  alt?: string;
};

export function CodePoster({ title, code, tag, compact = false, alt }: CodePosterProps) {
  return (
    <figure className={compact ? `${styles.card} ${styles.compact}` : styles.card} aria-label={alt ?? title}>
      <figcaption className={styles.header}>
        <span>{title}</span>
        {tag ? <span>{tag}</span> : null}
      </figcaption>
      <pre className={styles.code}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
