import { describe, expect, it, vi } from "vitest";
import { forgetOnReject } from "./forget.util.js";

describe("forgetOnReject", () => {
    it("gives a value that is no promise as it is", () => {
        const value = { a: 1 };

        expect(forgetOnReject(value, () => undefined)).toBe(value);
    });

    it("forgets a rejection only", async () => {
        const forget = vi.fn();

        await expect(forgetOnReject(Promise.resolve(1), forget)).resolves.toBe(
            1,
        );
        expect(forget).not.toHaveBeenCalled();
        await expect(
            forgetOnReject(Promise.reject(new Error("x")), forget),
        ).rejects.toThrow("x");
        expect(forget).toHaveBeenCalledOnce();
    });
});
