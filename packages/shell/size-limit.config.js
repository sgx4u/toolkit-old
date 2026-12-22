/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "splitShellArguments",
        path: "dist/index.js",
        import: "{ splitShellArguments }",
        limit: "0.42 kB",
        brotli: true,
    },
    {
        name: "quoteShellArgument",
        path: "dist/index.js",
        import: "{ quoteShellArgument }",
        limit: "0.09 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "0.52 kB", brotli: true },
];

export default sizeLimitConfig;
