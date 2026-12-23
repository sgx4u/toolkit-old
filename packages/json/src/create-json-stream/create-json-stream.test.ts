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

    it.each([
        'Source [1]: {"a":1}',
        'Step [1]\n```json\n{"a":1}\n```',
        'Use "[" to open. {"a":1}',
        'Type "{" first [2], then {"a":1}',
    ])("finds the object in %j, whole or in pieces", (text) => {
        for (const size of [1, 2, 3, text.length]) {
            const stream = createJsonStream();
            for (let index = 0; index < text.length; index += size) {
                stream.push(text.slice(index, index + size));
            }

            expect(stream.read()).toEqual({ value: { a: 1 }, complete: true });
        }
    });

    it("keeps one number in brackets while nothing else follows", () => {
        const stream = createJsonStream();
        stream.push("See [1] and [2].");
        expect(stream.read()).toEqual({ value: [1], complete: false });
        stream.push(' {"a');
        expect(stream.read()).toEqual({ value: {}, complete: false });
    });

    it("takes a list that is not a few whole numbers", () => {
        for (const text of ['["1"]', "[1.5]", "[1, 2, 3, 4, 5, 6]"]) {
            const stream = createJsonStream();
            stream.push(text);
            expect(stream.read()?.complete).toBe(true);
        }
    });

    it.each([
        'Set tags[] to {"a":1}',
        '- [ ] task {"a":1}',
        'Read data["name"] of {"a":1}',
    ])("replaces the aside of %j with the object", (text) => {
        for (const size of [1, 2, 3, text.length]) {
            const stream = createJsonStream();
            for (let index = 0; index < text.length; index += size) {
                stream.push(text.slice(index, index + size));
            }

            expect(stream.read()).toEqual({ value: { a: 1 }, complete: true });
        }
    });

    it.each([
        ["[]", []],
        ['only data["name"]', ["name"]],
        ["[1] gives []", []],
    ])("keeps %j while nothing else follows", (text, value) => {
        const stream = createJsonStream();
        stream.push(text);
        expect(stream.read()).toEqual({ value, complete: false });
    });

    it("gives up on a value past 500 levels", () => {
        const deep = "[".repeat(600) + "]".repeat(600);
        const stream = createJsonStream();
        stream.push(deep);
        stream.push('{"a":1}');
        expect(stream.read()).toBeUndefined();

        const cited = createJsonStream();
        cited.push(`[1] ${deep}`);
        expect(cited.read()).toEqual({ value: [1], complete: false });
    });

    it("has no value for prose", () => {
        const stream = createJsonStream();
        stream.push("see [todo] here");
        expect(stream.read()).toBeUndefined();
    });
});

it("replaces a short list of numbers with the object after it", () => {
    const stream = createJsonStream();
    stream.push("As noted [1, 2], ");
    expect(stream.read()).toEqual({ value: [1, 2], complete: false });
    stream.push('here: {"a":1}');
    expect(stream.read()).toEqual({ value: { a: 1 }, complete: true });
});
