/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "escapeGlob",
        path: "dist/index.js",
        import: "{ escapeGlob }",
        limit: "0.06 kB",
        brotli: true,
    },
    {
        name: "globToRegExp",
        path: "dist/index.js",
        import: "{ globToRegExp }",
        limit: "3.42 kB",
        brotli: true,
    },
    {
        name: "matchesGlob",
        path: "dist/index.js",
        import: "{ matchesGlob }",
        limit: "3.26 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "4.55 kB", brotli: true },
];

export default sizeLimitConfig;
