import { describe, expect, it } from "vitest";
import { createZip } from "./create-zip/create-zip.js";
import { readZip } from "./read-zip/read-zip.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * input takes far longer than this.
 */
const timeLimitMs = 10_000;
const limits = { maximumSize: 1_000_000, maximumFiles: 100_000 };

describe("hostile input", () => {
    it.each([
        ["zeros", [0]],
        ["end record signatures", [0x50, 0x4b, 0x05, 0x06]],
        ["list signatures", [0x50, 0x4b, 0x01, 0x02]],
    ])("readZip finishes 1,000,000 bytes of %s", async (_, pattern) => {
        const bytes = Uint8Array.from(
            { length: 1_000_000 },
            (_unused, index) => pattern[index % pattern.length]!,
        );
        const started = performance.now();

        await expect(readZip({ bytes, ...limits })).resolves.toEqual({
            isValid: false,
            reason: "damaged",
        });
        expect(performance.now() - started).toBeLessThan(timeLimitMs);
    });

    it("finishes 20,000 files and a long path of many folders", async () => {
        const files = Array.from({ length: 20_000 }, (_, index) => ({
            path: index === 0 ? "a/".repeat(30_000) + "a" : String(index),
            content: "",
        }));
        const started = performance.now();

        const result = await readZip({
            bytes: await createZip({ files }),
            ...limits,
        });

        expect(result.isValid && result.files.length).toBe(20_000);
        expect(performance.now() - started).toBeLessThan(timeLimitMs);
    }, 30_000);
});
