import { describe, expect, it, vi } from "vitest";
import { listenOnce } from "./listen-once.js";

describe("listenOnce", () => {
    it("resolves with the next event and removes the listener", async () => {
        const target = new EventTarget();
        const remove = vi.spyOn(target, "removeEventListener");
        const signal = new AbortController().signal;
        const opened = listenOnce({ target, name: "open", signal });
        const event = new Event("open");

        target.dispatchEvent(new Event("close"));
        target.dispatchEvent(event);

        await expect(opened).resolves.toBe(event);
        expect(remove).toHaveBeenCalledTimes(1);
    });

    it("rejects with the abort reason and removes the listener", async () => {
        const target = new EventTarget();
        const remove = vi.spyOn(target, "removeEventListener");
        const controller = new AbortController();
        const opened = listenOnce({
            target,
            name: "open",
            signal: controller.signal,
        });

        controller.abort(new Error("late"));

        await expect(opened).rejects.toThrow("late");
        expect(remove).toHaveBeenCalledTimes(1);
    });

    it("does not listen when the signal has already aborted", async () => {
        const target = new EventTarget();
        const add = vi.spyOn(target, "addEventListener");

        await expect(
            listenOnce({ target, name: "open", signal: AbortSignal.abort() }),
        ).rejects.toMatchObject({ name: "AbortError" });
        expect(add).not.toHaveBeenCalled();
    });
});
