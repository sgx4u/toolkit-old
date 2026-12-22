import { describe, expect, it, vi } from "vitest";
import { createQueue } from "./create-queue.js";
import { sleep } from "../sleep/sleep.js";

describe("createQueue", () => {
    it("runs one task at a time by default, in order", async () => {
        const queue = createQueue();
        const events: string[] = [];
        const add = (id: number): Promise<number> =>
            queue.add({
                run: async () => {
                    events.push(`start ${id}`);
                    await sleep(1);
                    events.push(`end ${id}`);
                    return id;
                },
            });

        await expect(Promise.all([add(1), add(2)])).resolves.toEqual([1, 2]);
        expect(events).toEqual(["start 1", "end 1", "start 2", "end 2"]);
    });

    it("runs up to concurrency tasks at once", async () => {
        const queue = createQueue({ concurrency: 2 });
        for (let id = 0; id < 5; id += 1) {
            void queue.add({ run: () => sleep(1) });
        }

        expect(queue.getActiveCount()).toBe(2);
        expect(queue.getSize()).toBe(3);
        await queue.onIdle();
        expect(queue.getActiveCount()).toBe(0);
        expect(queue.getSize()).toBe(0);
    });

    it("starts a higher priority first and keeps the order of equal ones", async () => {
        const queue = createQueue();
        const started: string[] = [];
        const add = (id: string, priority?: number): void => {
            void queue.add({
                run: () => started.push(id),
                ...(priority !== undefined && { priority }),
            });
        };
        queue.pause();
        add("a");
        add("low", -1);
        add("high", 5);
        add("b");
        add("high 2", 5);
        queue.resume();
        await queue.onIdle();

        expect(started).toEqual(["high", "high 2", "a", "b", "low"]);
    });

    it("starts nothing while paused", async () => {
        const queue = createQueue();
        const run = vi.fn();
        queue.pause();
        void queue.add({ run });
        await sleep(1);
        expect(run).not.toHaveBeenCalled();

        queue.resume();
        await queue.onIdle();
        expect(run).toHaveBeenCalledOnce();
    });

    it("rejects the waiting tasks on clear and finishes the running one", async () => {
        const queue = createQueue();
        const running = queue.add({ run: () => sleep(1).then(() => "ok") });
        const dropped = queue.add({ run: () => "never" });
        queue.clear();

        await expect(dropped).rejects.toMatchObject({ name: "AbortError" });
        await expect(running).resolves.toBe("ok");
    });

    it("drops an aborted task that waits, and goes on after a failure", async () => {
        const queue = createQueue();
        const controller = new AbortController();
        const failing = queue.add({
            run: () => Promise.reject(new Error("bad")),
        });
        const aborted = queue.add({
            run: () => "never",
            signal: controller.signal,
        });
        const last = queue.add({ run: () => "last" });
        controller.abort("left");

        await expect(aborted).rejects.toBe("left");
        await expect(failing).rejects.toThrow("bad");
        await expect(last).resolves.toBe("last");
        await expect(
            queue.add({ run: () => 1, signal: AbortSignal.abort("early") }),
        ).rejects.toBe("early");
    });

    it("starts no task that is aborted before its listener runs", async () => {
        const queue = createQueue();
        const controller = new AbortController();
        const run = vi.fn();
        // Registered first, so it runs while the aborted task still waits.
        controller.signal.addEventListener("abort", () => queue.resume());
        queue.pause();
        const aborted = queue.add({ run, signal: controller.signal });
        const others = [1, 2, 3].map((id) => queue.add({ run: () => id }));

        controller.abort("left");

        await expect(aborted).rejects.toBe("left");
        await expect(Promise.all(others)).resolves.toEqual([1, 2, 3]);
        expect(run).not.toHaveBeenCalled();
    });

    it("keeps order, size and clear right while a long line shrinks", async () => {
        const queue = createQueue();
        const started: number[] = [];
        queue.pause();
        const tasks = Array.from({ length: 10 }, (_item, id) =>
            queue.add({
                run: () => {
                    started.push(id);
                    if (id === 2) {
                        void queue.add({
                            run: () => started.push(99),
                            priority: 1,
                        });
                    }
                    if (id === 4) queue.clear();
                },
            }),
        );
        const results = Promise.allSettled(tasks);

        expect(queue.getSize()).toBe(10);
        queue.resume();
        await queue.onIdle();

        expect(started).toEqual([0, 1, 2, 99, 3, 4]);
        expect(queue.getSize()).toBe(0);
        const statuses = (await results).map(({ status }) => status);
        expect(statuses.filter((status) => status === "rejected")).toHaveLength(
            5,
        );
    });

    it("resolves onIdle at once for an empty queue, and after an abort empties it", async () => {
        const queue = createQueue();
        await queue.onIdle();

        queue.pause();
        const controller = new AbortController();
        const aborted = queue.add({ run: () => 1, signal: controller.signal });
        const idle = queue.onIdle();
        controller.abort("left");

        await expect(aborted).rejects.toBe("left");
        await expect(idle).resolves.toBeUndefined();
    });

    it.each([0, -1, 1.5, Number.NaN])(
        "throws for concurrency %s",
        (concurrency) => {
            expect(() => createQueue({ concurrency })).toThrow(
                new RangeError(
                    `createQueue: concurrency must be a positive integer or Infinity, received ${concurrency}`,
                ),
            );
        },
    );

    it("leaves no listener on a signal after clear", async () => {
        const queue = createQueue();
        const controller = new AbortController();
        const remove = vi.spyOn(controller.signal, "removeEventListener");
        queue.pause();
        const task = queue.add({ run: () => 1, signal: controller.signal });

        queue.clear();

        await expect(task).rejects.toMatchObject({ name: "AbortError" });
        expect(remove).toHaveBeenCalledTimes(1);
    });
});
