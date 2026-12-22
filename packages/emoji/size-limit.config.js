/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "hasEmoji",
        path: "dist/index.js",
        import: "{ hasEmoji }",
        limit: "0.5 kB",
        brotli: true,
    },
    {
        name: "getEmojiName",
        path: "dist/index.js",
        import: "{ getEmojiName }",
        limit: "22.46 kB",
        brotli: true,
    },
    {
        name: "replaceEmojiShortcodes",
        path: "dist/index.js",
        import: "{ replaceEmojiShortcodes }",
        limit: "13.07 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "35.19 kB", brotli: true },
];

export default sizeLimitConfig;
