/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "addMoney",
        path: "dist/index.js",
        import: "{ addMoney }",
        limit: "0.4 kB",
        brotli: true,
    },
    {
        name: "allocateMoney",
        path: "dist/index.js",
        import: "{ allocateMoney }",
        limit: "0.99 kB",
        brotli: true,
    },
    {
        name: "sumLineItems",
        path: "dist/index.js",
        import: "{ sumLineItems }",
        limit: "1.52 kB",
        brotli: true,
    },
    {
        name: "formatMoney",
        path: "dist/index.js",
        import: "{ formatMoney }",
        limit: "0.64 kB",
        brotli: true,
    },
    {
        name: "parseMoney",
        path: "dist/index.js",
        import: "{ parseMoney }",
        limit: "4.27 kB",
        brotli: true,
    },
    {
        name: "calculateLoanPayment",
        path: "dist/index.js",
        import: "{ calculateLoanPayment }",
        limit: "1.31 kB",
        brotli: true,
    },
    {
        name: "calculateInternalRateOfReturn",
        path: "dist/index.js",
        import: "{ calculateInternalRateOfReturn }",
        limit: "0.83 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "9.31 kB", brotli: true },
];

export default sizeLimitConfig;
