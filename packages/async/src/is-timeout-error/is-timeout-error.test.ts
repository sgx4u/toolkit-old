import { describe, expect, it } from "vitest";
import { isTimeoutError } from "./is-timeout-error.js";
import { withTimeout } from "../with-timeout/with-timeout.js";

describe("isTimeoutError", () => {
    it("is true for the error of withTimeout", async () => {
        const error: unknown = await withTimeout({
            run: () => new Promise(() => undefined),
            timeout: 1,
        }).catch((reason: unknown) => reason);

        expect(isTimeoutError(error)).toBe(true);
    });

    it.each([new Error("failed"), AbortSignal.abort().reason, null, 5])(
        "is false for %s",
        (error) => {
            expect(isTimeoutError(error)).toBe(false);
        },
    );
});
