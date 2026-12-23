/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "detectFileType",
        path: "dist/index.js",
        import: "{ detectFileType }",
        limit: "2.78 kB",
        brotli: true,
    },
    {
        name: "getImageDimensions",
        path: "dist/index.js",
        import: "{ getImageDimensions }",
        limit: "2.18 kB",
        brotli: true,
    },
    {
        name: "matchesFileAccept",
        path: "dist/index.js",
        import: "{ matchesFileAccept }",
        limit: "1.99 kB",
        brotli: true,
    },
    {
        name: "splitFileName",
        path: "dist/index.js",
        import: "{ splitFileName }",
        limit: "0.11 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "6.34 kB", brotli: true },
];

export default sizeLimitConfig;
