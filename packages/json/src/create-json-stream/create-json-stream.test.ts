import { describe, expect, it } from "vitest";
import { createJsonStream } from "./create-json-stream.js";

describe("createJsonStream", () => {
    it("shows the value as it arrives", () => {
        const stream = createJsonStream();
        expect(stream.read()).toBeUndefined();
        stream.push('Sure! {"name": "Ad');
        const first = stream.read();
        expect(first).toEqual({ value: { name: "Ad" }, complete: false });
        stream.push('a", "age": 36}');
        expect(stream.read()).toEqual({
            value: { name: "Ada", age: 36 },
            complete: true,
        });
        stream.push("``` more {");
        expect(stream.read()?.complete).toBe(true);
        expect(first?.value).toEqual({ name: "Ad" });
    });

    it("copies the open arrays and objects for each read", () => {
        const stream = createJsonStream();
        stream.push('[{"a": [1,');
        const first = stream.read();
        stream.push('2,"x');
        expect(stream.read()?.value).toEqual([{ a: [1, 2, "x"] }]);
        expect(first?.value).toEqual([{ a: [1] }]);
    });

    it("skips prose brackets and reads one character at a time", () => {
        const stream = createJsonStream();
        for (const character of "see [todo] ```json\n{a: 'b'}\n```") {
            stream.push(character);
        }

        expect(stream.read()).toEqual({ value: { a: "b" }, complete: true });
    });

    it("has no value for prose", () => {
        const stream = createJsonStream();
        stream.push("see [todo] here");
        expect(stream.read()).toBeUndefined();
    });
});
