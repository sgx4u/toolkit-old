/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "toRomanNumeral",
        path: "dist/index.js",
        import: "{ toRomanNumeral }",
        limit: "0.2 kB",
        brotli: true,
    },
    {
        name: "parseLocaleNumber",
        path: "dist/index.js",
        import: "{ parseLocaleNumber }",
        limit: "0.78 kB",
        brotli: true,
    },
    {
        name: "allocateByWeights",
        path: "dist/index.js",
        import: "{ allocateByWeights }",
        limit: "0.65 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "1.81 kB", brotli: true },
];

export default sizeLimitConfig;
