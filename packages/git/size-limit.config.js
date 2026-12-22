/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseConventionalCommit",
        path: "dist/index.js",
        import: "{ parseConventionalCommit }",
        limit: "0.83 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "0.86 kB", brotli: true },
];

export default sizeLimitConfig;
