import { describe, expect, it } from "vitest";
import { isMixedScript } from "./is-mixed-script.js";

describe("isMixedScript", () => {
    it.each([
        "hello",
        "",
        "123",
        "東京あ",
        "Tokyo 東京",
        "helloあア",
        "hello한글",
        "helloㄅ",
        "東京한글",
        "コーヒー",
    ])("allows %j", (text) => {
        expect(isMixedScript(text)).toBe(false);
    });

    it.each(["p\u0430ypal", "helloΩ", "αб", "あ한", "ㄅあ", "helloעברית"])(
        "reports %j",
        (text) => {
            expect(isMixedScript(text)).toBe(true);
        },
    );
});
