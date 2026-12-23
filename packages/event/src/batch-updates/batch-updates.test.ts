import { describe, expect, it, vi } from "vitest";
import { createObservableValue } from "../create-observable-value/create-observable-value.js";
import { batchUpdates } from "./batch-updates.js";

describe("batchUpdates", () => {
    it("tells each listener once, after the outer batch", () => {
        const value = createObservableValue({ initialValue: 0 });
        const listener = vi.fn();
        value.subscribe(listener);

        const result = batchUpdates(() => {
            value.set(1);
            batchUpdates(() => value.set(2));
            expect(value.get()).toBe(2);
            expect(listener).not.toHaveBeenCalled();
            return "done";
        });

        expect(result).toBe("done");
        expect(listener.mock.calls).toEqual([[2, 0]]);
    });

    it("says nothing of a value that ends where it started", () => {
        const value = createObservableValue({ initialValue: 0 });
        const listener = vi.fn();
        value.subscribe(listener);

        batchUpdates(() => {
            value.set(1);
            value.set(0);
        });

        expect(listener).not.toHaveBeenCalled();
    });

    it("keeps the changes and tells them when run throws", () => {
        const value = createObservableValue({ initialValue: 0 });
        const listener = vi.fn();
        value.subscribe(listener);
        const run = (): void => {
            value.set(1);
            throw new Error("run");
        };

        expect(() => batchUpdates(run)).toThrow("run");
        expect(listener).toHaveBeenCalledWith(1, 0);

        value.set(0);
        value.subscribe(() => {
            throw new Error("listener");
        });
        expect(() => batchUpdates(run)).toThrow(AggregateError);
    });
});
