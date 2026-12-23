/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "createQrCode",
        path: "dist/index.js",
        import: "{ createQrCode }",
        limit: "2.36 kB",
        brotli: true,
    },
    {
        name: "formatQrCodeSvg",
        path: "dist/index.js",
        import: "{ formatQrCodeSvg }",
        limit: "2.8 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.82 kB", brotli: true },
];

export default sizeLimitConfig;
