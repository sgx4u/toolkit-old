/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "randomInteger",
        path: "dist/index.js",
        import: "{ randomInteger }",
        limit: "0.12 kB",
        brotli: true,
    },
    {
        name: "createUniqueRandomInteger",
        path: "dist/index.js",
        import: "{ createUniqueRandomInteger }",
        limit: "0.19 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "0.59 kB", brotli: true },
];

export default sizeLimitConfig;
