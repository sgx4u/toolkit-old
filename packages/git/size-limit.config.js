/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "isGitBranchName",
        path: "dist/index.js",
        import: "{ isGitBranchName }",
        limit: "0.15 kB",
        brotli: true,
    },
    {
        name: "isGitIgnored",
        path: "dist/index.js",
        import: "{ isGitIgnored }",
        limit: "1.45 kB",
        brotli: true,
    },
    {
        name: "parseConventionalCommit",
        path: "dist/index.js",
        import: "{ parseConventionalCommit }",
        limit: "0.83 kB",
        brotli: true,
    },
    {
        name: "parseGitUrl",
        path: "dist/index.js",
        import: "{ parseGitUrl }",
        limit: "0.62 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.76 kB", brotli: true },
];

export default sizeLimitConfig;
