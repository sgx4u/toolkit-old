/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getDateParts",
        path: "dist/index.js",
        import: "{ getDateParts }",
        limit: "2.37 kB",
        brotli: true,
    },
    {
        name: "addDuration",
        path: "dist/index.js",
        import: "{ addDuration }",
        limit: "3.01 kB",
        brotli: true,
    },
    {
        name: "formatDate",
        path: "dist/index.js",
        import: "{ formatDate }",
        limit: "4.69 kB",
        brotli: true,
    },
    {
        name: "getNextCronRuns",
        path: "dist/index.js",
        import: "{ getNextCronRuns }",
        limit: "5.95 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "49.73 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
