import { describe, expect, it, vi } from "vitest";
import { report } from "./report.util.js";

describe("report", () => {
    it("passes the event on, and does nothing without a callback", () => {
        const onError = vi.fn();
        report(onError, "a");
        report(undefined, "b");

        expect(onError.mock.calls).toEqual([["a"]]);
    });

    it("drops an error of the callback", () => {
        expect(() =>
            report(() => {
                throw new Error("logger down");
            }, "a"),
        ).not.toThrow();
    });
});
