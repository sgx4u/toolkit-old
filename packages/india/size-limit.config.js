/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseGstin",
        path: "dist/index.js",
        import: "{ parseGstin }",
        limit: "0.83 kB",
        brotli: true,
    },
    {
        name: "parsePan",
        path: "dist/index.js",
        import: "{ parsePan }",
        limit: "0.22 kB",
        brotli: true,
    },
    {
        name: "getPinCodeRegion",
        path: "dist/index.js",
        import: "{ getPinCodeRegion }",
        limit: "0.48 kB",
        brotli: true,
    },
    {
        name: "calculateGst",
        path: "dist/index.js",
        import: "{ calculateGst }",
        limit: "0.76 kB",
        brotli: true,
    },
    {
        name: "formatUpiLink",
        path: "dist/index.js",
        import: "{ formatUpiLink }",
        limit: "0.33 kB",
        brotli: true,
    },
    {
        name: "parseUpiLink",
        path: "dist/index.js",
        import: "{ parseUpiLink }",
        limit: "0.49 kB",
        brotli: true,
    },
    {
        name: "parseCin",
        path: "dist/index.js",
        import: "{ parseCin }",
        limit: "0.65 kB",
        brotli: true,
    },
    {
        name: "getIfscBankName",
        path: "dist/index.js",
        import: "{ getIfscBankName }",
        limit: "2.35 kB",
        brotli: true,
    },
    {
        name: "getPinCodeStates",
        path: "dist/index.js",
        import: "{ getPinCodeStates }",
        limit: "0.95 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "5.19 kB", brotli: true },
];

export default sizeLimitConfig;
