import localFont from 'next/font/local';

export const oswald = localFont({
  src: './fonts/oswald-latin.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-plakat',
  display: 'swap',
  preload: true,
});

export const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  weight: '400 500',
  style: 'normal',
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});
