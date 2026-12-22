/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "normalizeEmail",
        path: "dist/index.js",
        import: "{ normalizeEmail }",
        limit: "3.43 kB",
        brotli: true,
    },
    {
        name: "isDisposableEmail",
        path: "dist/index.js",
        import: "{ isDisposableEmail }",
        limit: "64.02 kB",
        brotli: true,
    },
    {
        name: "getEmailSuggestion",
        path: "dist/index.js",
        import: "{ getEmailSuggestion }",
        limit: "3.68 kB",
        brotli: true,
    },
    {
        name: "parseEmailAddresses",
        path: "dist/index.js",
        import: "{ parseEmailAddresses }",
        limit: "3.88 kB",
        brotli: true,
    },
    {
        name: "formatEmailAddress",
        path: "dist/index.js",
        import: "{ formatEmailAddress }",
        limit: "3.14 kB",
        brotli: true,
    },
    {
        name: "extractEmailReply",
        path: "dist/index.js",
        import: "{ extractEmailReply }",
        limit: "1.06 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "74.74 kB", brotli: true },
];

export default sizeLimitConfig;
