import { describe, expect, it } from "vitest";
import { createEventReader } from "./event-reader.util.js";
import { readEvents } from "./read-events.util.js";

describe("readEvents", () => {
    it("fails when the next piece takes too long", async () => {
        const events = readEvents({
            source: new ReadableStream<string>({
                start: (controller) => controller.enqueue("data: a\n\n"),
            }),
            reader: createEventReader({ functionName: "caller" }),
            idleTimeout: 10,
        });

        await expect(events.next()).resolves.toMatchObject({
            value: { data: "a" },
        });
        await expect(events.next()).rejects.toMatchObject({
            name: "TimeoutError",
        });
    });
});
