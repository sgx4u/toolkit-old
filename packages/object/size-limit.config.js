/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "pick",
        path: "dist/index.js",
        import: "{ pick }",
        limit: "0.09 kB",
        brotli: true,
    },
    {
        name: "setPath",
        path: "dist/index.js",
        import: "{ setPath }",
        limit: "0.52 kB",
        brotli: true,
    },
    {
        name: "isEqual",
        path: "dist/index.js",
        import: "{ isEqual }",
        limit: "0.51 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "3.91 kB", brotli: true },
];

export default sizeLimitConfig;
