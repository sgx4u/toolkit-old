/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "connectServerSentEvents",
        path: "dist/index.js",
        import: "{ connectServerSentEvents }",
        limit: "2.72 kB",
        brotli: true,
    },
    {
        name: "createServerSentEventChannel",
        path: "dist/index.js",
        import: "{ createServerSentEventChannel }",
        limit: "1.39 kB",
        brotli: true,
    },
    {
        name: "createServerSentEventParser",
        path: "dist/index.js",
        import: "{ createServerSentEventParser }",
        limit: "0.87 kB",
        brotli: true,
    },
    {
        name: "createServerSentEventResponse",
        path: "dist/index.js",
        import: "{ createServerSentEventResponse }",
        limit: "1.15 kB",
        brotli: true,
    },
    {
        name: "createServerSentEventWriter",
        path: "dist/index.js",
        import: "{ createServerSentEventWriter }",
        limit: "0.46 kB",
        brotli: true,
    },
    {
        name: "formatServerSentEvent",
        path: "dist/index.js",
        import: "{ formatServerSentEvent }",
        limit: "0.41 kB",
        brotli: true,
    },
    {
        name: "parseServerSentEvents",
        path: "dist/index.js",
        import: "{ parseServerSentEvents }",
        limit: "0.81 kB",
        brotli: true,
    },
    {
        name: "readServerSentEvents",
        path: "dist/index.js",
        import: "{ readServerSentEvents }",
        limit: "1.64 kB",
        brotli: true,
    },
    {
        name: "SERVER_SENT_EVENT_HEADERS",
        path: "dist/index.js",
        import: "{ SERVER_SENT_EVENT_HEADERS }",
        limit: "0.1 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "4.39 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
