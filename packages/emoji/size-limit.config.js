/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "hasEmoji",
        path: "dist/index.js",
        import: "{ hasEmoji }",
        limit: "0.62 kB",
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
        limit: "15.29 kB",
        brotli: true,
    },
    {
        name: "listEmojis",
        path: "dist/index.js",
        import: "{ listEmojis }",
        limit: "39.81 kB",
        brotli: true,
    },
    {
        name: "searchEmojis",
        path: "dist/index.js",
        import: "{ searchEmojis }",
        limit: "59.19 kB",
        brotli: true,
    },
    {
        name: "replaceEmojisWithShortcodes",
        path: "dist/index.js",
        import: "{ replaceEmojisWithShortcodes }",
        limit: "15.27 kB",
        brotli: true,
    },
    {
        name: "setEmojiSkinTone",
        path: "dist/index.js",
        import: "{ setEmojiSkinTone }",
        limit: "1.71 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "60.58 kB", brotli: true },
];

export default sizeLimitConfig;
