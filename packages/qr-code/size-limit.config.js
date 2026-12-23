/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "createQrCode",
        path: "dist/index.js",
        import: "{ createQrCode }",
        limit: "2.37 kB",
        brotli: true,
    },
    {
        name: "formatQrCodeSvg",
        path: "dist/index.js",
        import: "{ formatQrCodeSvg }",
        limit: "2.84 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.87 kB", brotli: true },
];

export default sizeLimitConfig;
