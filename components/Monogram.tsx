import { useId } from 'react';

type MonogramProps = {
  className?: string;
  variant?: 'flat' | 'metallic';
  decorative?: boolean;
  title?: string;
};

/**
 * Chamfered brutalist geometric "FA" monogram matching the weight,
 * beveled shoulders, and horizontal negative space of the reference mark.
 */
export function Monogram({
  className,
  variant = 'flat',
  decorative = true,
  title = 'FA monogram',
}: MonogramProps) {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `fa-metal-${uid}`;
  const bevelGradId = `fa-bevel-${uid}`;

  const fPath = 'M0 24 L38 0 L156 0 L156 29 L64 29 L64 41 L148 41 L148 69 L64 69 L64 100 L0 100 Z';
  const aPath =
    'M172 24 L216 0 L289 0 L333 24 L333 100 L269 100 L269 78 L236 78 L236 100 L172 100 Z M218 29 L218 52 L287 52 L287 29 Z';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 333 100"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : title}
      preserveAspectRatio="xMidYMid meet"
    >
      {variant === 'metallic' ? (
        <>
          <defs>
            <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="28%" stopColor="#D6D6D6" />
              <stop offset="52%" stopColor="#6D6D6D" />
              <stop offset="76%" stopColor="#E9E9E9" />
              <stop offset="100%" stopColor="#8E8E8E" />
            </linearGradient>
            <linearGradient id={bevelGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path d={fPath} fill={`url(#${bodyGradId})`} stroke={`url(#${bevelGradId})`} strokeWidth="1.5" />
          <path
            d={aPath}
            fillRule="evenodd"
            fill={`url(#${bodyGradId})`}
            stroke={`url(#${bevelGradId})`}
            strokeWidth="1.5"
          />
        </>
      ) : (
        <>
          <path d={fPath} fill="currentColor" />
          <path d={aPath} fillRule="evenodd" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
