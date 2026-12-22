import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBatcher } from "./create-batcher.js";

describe("createBatcher", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("loads the keys of one turn together, each once", async () => {
        const loadMany = vi.fn(async (ids: number[]) =>
            ids.map((id) => `user ${id}`),
        );
        const load = createBatcher({ loadMany });
        const results = Promise.all([load(1), load(2), load(1)]);
        await vi.advanceTimersByTimeAsync(0);

        await expect(results).resolves.toEqual(["user 1", "user 2", "user 1"]);
        expect(loadMany.mock.calls).toEqual([[[1, 2]]]);
    });

    it("collects for wait milliseconds from the first call", async () => {
        const loadMany = vi.fn(async (ids: number[]) => ids);
        const load = createBatcher({ loadMany, wait: 50 });
        void load(1);
        await vi.advanceTimersByTimeAsync(40);
        void load(2);
        await vi.advanceTimersByTimeAsync(10);
        void load(3);
        await vi.advanceTimersByTimeAsync(50);

        expect(loadMany.mock.calls).toEqual([[[1, 2]], [[3]]]);
    });

    it("loads a full batch at once and starts another", async () => {
        const loadMany = vi.fn(async (ids: number[]) => ids);
        const load = createBatcher({ loadMany, wait: 50, maximumSize: 2 });
        for (const id of [1, 2, 3]) void load(id);

        expect(loadMany.mock.calls).toEqual([[[1, 2]]]);
        await vi.advanceTimersByTimeAsync(50);
        expect(loadMany.mock.calls).toEqual([[[1, 2]], [[3]]]);
        expect(vi.getTimerCount()).toBe(0);
    });

    it("rejects only the calls of a key whose result is an Error", async () => {
        const load = createBatcher<number, string>({
            loadMany: async (ids) =>
                ids.map((id) => (id === 2 ? new Error("missing") : "ok")),
        });
        const results = Promise.allSettled([load(1), load(2)]);
        await vi.advanceTimersByTimeAsync(0);

        await expect(results).resolves.toMatchObject([
            { status: "fulfilled", value: "ok" },
            { status: "rejected", reason: new Error("missing") },
        ]);
    });

    it("rejects every call when loadMany fails, and loads again later", async () => {
        const loadMany = vi
            .fn<(ids: number[]) => Promise<number[]>>()
            .mockRejectedValueOnce(new Error("down"))
            .mockImplementation(async (ids) => ids);
        const load = createBatcher({ loadMany });
        const results = Promise.allSettled([load(1), load(2)]);
        await vi.advanceTimersByTimeAsync(0);
        await expect(results).resolves.toMatchObject([
            { reason: new Error("down") },
            { reason: new Error("down") },
        ]);

        const again = load(1);
        await vi.advanceTimersByTimeAsync(0);
        await expect(again).resolves.toBe(1);
    });

    it("rejects when the number of results is wrong", async () => {
        const load = createBatcher({
            loadMany: async (ids: number[]) => ids.slice(1),
        });
        const result = expect(load(1)).rejects.toThrow(
            new RangeError(
                "createBatcher: loadMany must resolve with 1 results, received 0",
            ),
        );
        await vi.advanceTimersByTimeAsync(0);
        await result;
    });

    it("rejects when loadMany throws before it returns", async () => {
        const load = createBatcher<number, number>({
            loadMany: () => {
                throw new Error("bad");
            },
        });
        const result = expect(load(1)).rejects.toThrow("bad");
        await vi.advanceTimersByTimeAsync(0);
        await result;
    });
});
