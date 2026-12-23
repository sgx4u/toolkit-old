/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    { name: "root", path: "dist/index.js", limit: "22.29 kB", brotli: true },
    {
        name: "findHiddenCharacters",
        path: "dist/index.js",
        import: "{ findHiddenCharacters }",
        limit: "1.96 kB",
        brotli: true,
    },
    {
        name: "toConfusableSkeleton",
        path: "dist/index.js",
        import: "{ toConfusableSkeleton }",
        limit: "19.06 kB",
        brotli: true,
    },
    {
        name: "isMixedScript",
        path: "dist/index.js",
        import: "{ isMixedScript }",
        limit: "1.17 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
