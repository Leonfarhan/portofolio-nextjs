/** @type {import('next').NextConfig} */
const securityHeaders = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'X-Frame-Options', value: 'DENY' },
    {
        key: 'Content-Security-Policy',
        value: "frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
    },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
    { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=()' },
    { key: 'Strict-Transport-Security', value: 'max-age=300; includeSubDomains' },
];

const nextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,
    images: {
        formats: ['image/avif', 'image/webp'],
    },
    async headers() {
        return [
            {
                source: '/((?!og(?:/|\\.)).*)',
                headers: [
                    ...securityHeaders,
                    { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
                ],
            },
            {
                source: '/og.png',
                headers: [
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
                ],
            },
            {
                source: '/og/:path*',
                headers: [
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
                ],
            },
        ];
    },
};

export default nextConfig;
