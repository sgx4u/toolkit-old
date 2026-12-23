import { describe, expect, it } from "vitest";
import {
    deserializeError,
    formatError,
    getErrorCauses,
    getErrorMessage,
    serializeError,
    toError,
} from "./index.js";

/** Every function that reads data from outside finishes a huge one in time. */

const wide = {
    message: "x".repeat(1_000_000),
    items: Array.from({ length: 300_000 }, (_, index) => ({ index })),
};

let deep: object = { name: "Error", message: "root" };
for (let index = 0; index < 100_000; index += 1) {
    deep = { name: "Error", message: "x", cause: deep };
}

/** A small graph with very many paths through it. */
let shared: object = { name: "leaf" };
for (let index = 0; index < 40; index += 1) {
    shared = { left: shared, right: shared };
}

/** A key that nearly matches a secret name, many times over. */
const longKey = { ["passwor".repeat(100_000)]: 1 };

describe("hostile input", () => {
    it.each([wide, deep, shared, longKey])("finishes in time %#", (data) => {
        const started = performance.now();
        deserializeError(data);
        formatError(data);
        getErrorCauses(data);
        getErrorMessage(data);
        serializeError(data);
        toError(data);

        expect(performance.now() - started).toBeLessThan(5000);
    });
});
