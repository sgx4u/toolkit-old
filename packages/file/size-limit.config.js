/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "detectFileType",
        path: "dist/index.js",
        import: "{ detectFileType }",
        limit: "3.44 kB",
        brotli: true,
    },
    {
        name: "getImageDimensions",
        path: "dist/index.js",
        import: "{ getImageDimensions }",
        limit: "2.65 kB",
        brotli: true,
    },
    {
        name: "matchesFileAccept",
        path: "dist/index.js",
        import: "{ matchesFileAccept }",
        limit: "2.55 kB",
        brotli: true,
    },
    {
        name: "splitFileName",
        path: "dist/index.js",
        import: "{ splitFileName }",
        limit: "0.11 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "7.49 kB", brotli: true },
];

export default sizeLimitConfig;
