/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "globToRegExp",
        path: "dist/index.js",
        import: "{ globToRegExp }",
        limit: "2.42 kB",
        brotli: true,
    },
    {
        name: "matchesGlob",
        path: "dist/index.js",
        import: "{ matchesGlob }",
        limit: "2.8 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "3.33 kB", brotli: true },
];

export default sizeLimitConfig;
