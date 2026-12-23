/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "compareVersions",
        path: "dist/index.js",
        import: "{ compareVersions }",
        limit: "0.53 kB",
        brotli: true,
    },
    {
        name: "extractVersion",
        path: "dist/index.js",
        import: "{ extractVersion }",
        limit: "0.44 kB",
        brotli: true,
    },
    {
        name: "findLatestVersion",
        path: "dist/index.js",
        import: "{ findLatestVersion }",
        limit: "1.39 kB",
        brotli: true,
    },
    {
        name: "getVersionDifference",
        path: "dist/index.js",
        import: "{ getVersionDifference }",
        limit: "0.55 kB",
        brotli: true,
    },
    {
        name: "incrementVersion",
        path: "dist/index.js",
        import: "{ incrementVersion }",
        limit: "0.77 kB",
        brotli: true,
    },
    {
        name: "parseVersion",
        path: "dist/index.js",
        import: "{ parseVersion }",
        limit: "0.43 kB",
        brotli: true,
    },
    {
        name: "satisfiesVersionRange",
        path: "dist/index.js",
        import: "{ satisfiesVersionRange }",
        limit: "1.35 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.17 kB", brotli: true },
];

export default sizeLimitConfig;
