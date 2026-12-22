/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "escapeGlob",
        path: "dist/index.js",
        import: "{ escapeGlob }",
        limit: "0.08 kB",
        brotli: true,
    },
    {
        name: "globToRegExp",
        path: "dist/index.js",
        import: "{ globToRegExp }",
        limit: "3.58 kB",
        brotli: true,
    },
    {
        name: "matchesGlob",
        path: "dist/index.js",
        import: "{ matchesGlob }",
        limit: "3.56 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "4.8 kB", brotli: true },
];

export default sizeLimitConfig;
