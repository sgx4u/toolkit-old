/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getDateParts",
        path: "dist/index.js",
        import: "{ getDateParts }",
        limit: "2.24 kB",
        brotli: true,
    },
    {
        name: "addDuration",
        path: "dist/index.js",
        import: "{ addDuration }",
        limit: "2.88 kB",
        brotli: true,
    },
    {
        name: "formatDate",
        path: "dist/index.js",
        import: "{ formatDate }",
        limit: "4.56 kB",
        brotli: true,
    },
    {
        name: "getNextCronRuns",
        path: "dist/index.js",
        import: "{ getNextCronRuns }",
        limit: "5.82 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "56.52 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
