/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseShellCommand",
        path: "dist/index.js",
        import: "{ parseShellCommand }",
        limit: "2.14 kB",
        brotli: true,
    },
    {
        name: "splitShellArguments",
        path: "dist/index.js",
        import: "{ splitShellArguments }",
        limit: "1.09 kB",
        brotli: true,
    },
    {
        name: "quoteShellArgument",
        path: "dist/index.js",
        import: "{ quoteShellArgument }",
        limit: "0.09 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.53 kB", brotli: true },
];

export default sizeLimitConfig;
