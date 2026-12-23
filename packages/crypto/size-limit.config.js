/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "hashData",
        path: "dist/index.js",
        import: "{ hashData }",
        limit: "0.59 kB",
        brotli: true,
    },
    {
        name: "hashPassword",
        path: "dist/index.js",
        import: "{ hashPassword }",
        limit: "0.87 kB",
        brotli: true,
    },
    {
        name: "verifyPassword",
        path: "dist/index.js",
        import: "{ verifyPassword }",
        limit: "1.19 kB",
        brotli: true,
    },
    {
        name: "encryptText",
        path: "dist/index.js",
        import: "{ encryptText }",
        limit: "0.95 kB",
        brotli: true,
    },
    {
        name: "verifyWebhookSignature",
        path: "dist/index.js",
        import: "{ verifyWebhookSignature }",
        limit: "1.74 kB",
        brotli: true,
    },
    {
        name: "verifyTotpCode",
        path: "dist/index.js",
        import: "{ verifyTotpCode }",
        limit: "1.23 kB",
        brotli: true,
    },
    {
        name: "decodeJwt",
        path: "dist/index.js",
        import: "{ decodeJwt }",
        limit: "0.56 kB",
        brotli: true,
    },
    {
        name: "isEqualConstantTime",
        path: "dist/index.js",
        import: "{ isEqualConstantTime }",
        limit: "0.23 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "4.95 kB", brotli: true },
];

export default sizeLimitConfig;
