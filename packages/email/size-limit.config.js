/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "normalizeEmail",
        path: "dist/index.js",
        import: "{ normalizeEmail }",
        limit: "3.98 kB",
        brotli: true,
    },
    {
        name: "isDisposableEmail",
        path: "dist/index.js",
        import: "{ isDisposableEmail }",
        limit: "64.28 kB",
        brotli: true,
    },
    {
        name: "getEmailSuggestion",
        path: "dist/index.js",
        import: "{ getEmailSuggestion }",
        limit: "3.91 kB",
        brotli: true,
    },
    {
        name: "parseEmailAddresses",
        path: "dist/index.js",
        import: "{ parseEmailAddresses }",
        limit: "4.39 kB",
        brotli: true,
    },
    {
        name: "formatEmailAddress",
        path: "dist/index.js",
        import: "{ formatEmailAddress }",
        limit: "3.39 kB",
        brotli: true,
    },
    {
        name: "extractEmailReply",
        path: "dist/index.js",
        import: "{ extractEmailReply }",
        limit: "1.37 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "75.66 kB", brotli: true },
];

export default sizeLimitConfig;
