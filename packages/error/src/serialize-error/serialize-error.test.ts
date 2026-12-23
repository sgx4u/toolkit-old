import { describe, expect, it } from "vitest";
import { createErrorClass } from "../create-error-class/create-error-class.js";
import { serializeError } from "./serialize-error.js";

describe("serializeError", () => {
    it("writes the name, message, code and cause, without the stack", () => {
        const cause = Object.assign(new Error("reset"), { code: "ECONNRESET" });
        expect(serializeError(new TypeError("Bad", { cause }))).toStrictEqual({
            name: "TypeError",
            message: "Bad",
            cause: { name: "Error", message: "reset", code: "ECONNRESET" },
        });
    });

    it("keeps the stack when asked", () => {
        const error = new Error("x", { cause: new Error("y") });
        const data = serializeError(error, { includeStack: true });
        expect(data.stack).toBe(error.stack);
        expect(data.cause).toHaveProperty("stack");
    });

    it("writes aggregated errors and the details of your own class", () => {
        const NotFound = createErrorClass<{ id: string }>({
            name: "NotFound",
            code: "NF",
        });
        const error = new AggregateError(
            [new NotFound("gone", { details: { id: "7" } }), "text"],
            "All failed",
        );
        expect(serializeError(error)).toStrictEqual({
            name: "AggregateError",
            message: "All failed",
            errors: [
                {
                    name: "NotFound",
                    message: "gone",
                    code: "NF",
                    details: { id: "7" },
                },
                "text",
            ],
        });
    });

    it("leaves out secret-looking keys at every level", () => {
        const error = Object.assign(new Error("x"), {
            password: "1",
            apiKey: "2",
            "x-api-key": "3",
            headers: { Authorization: "4", "set-cookie": "5", accept: "json" },
            body: { access_token: "6", clientSecret: "7", maxTokens: 8 },
        });
        expect(serializeError(error)).toStrictEqual({
            name: "Error",
            message: "x",
            headers: { accept: "json" },
            body: { maxTokens: 8 },
        });
    });

    it("writes JSON-safe values", () => {
        const data = serializeError(
            Object.assign(new Error("x"), {
                big: 10n,
                nan: Number.NaN,
                when: new Date(0),
                set: new Set([1]),
                list: [undefined, () => 1],
                skipped: undefined,
                run: () => 1,
                proto: JSON.parse('{"__proto__": 1}') as unknown,
                broken: {
                    get value(): never {
                        throw new Error("no");
                    },
                },
                toJson: {
                    toJSON: () => {
                        throw new Error("no");
                    },
                },
            }),
        );
        expect(JSON.parse(JSON.stringify(data))).toStrictEqual(data);
        expect(JSON.stringify(data)).toBe(
            '{"name":"Error","message":"x","big":"10","nan":null,"when":"1970-01-01T00:00:00.000Z","set":[1],"list":[null,null],"proto":{"__proto__":1},"broken":{},"toJson":"[Unreadable]"}',
        );
    });

    it("marks a cycle, not a value used twice", () => {
        const shared = { id: 1 };
        const error = Object.assign(new Error("x"), {
            first: shared,
            second: shared,
        });
        Object.assign(error, { self: error });
        error.cause = error;
        expect(serializeError(error)).toMatchObject({
            cause: "[Circular]",
            self: "[Circular]",
            first: shared,
            second: shared,
        });
    });

    it("stops at the depth limit", () => {
        const error = new Error("a", {
            cause: new Error("b", { cause: new Error("c") }),
        });
        expect(serializeError(error, { maxDepth: 0 }).cause).toBe(
            "[Truncated]",
        );
        expect(serializeError(error, { maxDepth: 1 }).cause).toStrictEqual({
            name: "Error",
            message: "b",
            cause: "[Truncated]",
        });
    });

    it("stops after 100,000 values", () => {
        const data = serializeError(
            Object.assign(new Error("x"), {
                list: Array.from({ length: 200_000 }, () => 1),
            }),
        );
        const list = data.list as unknown[];
        expect(list.length).toBeLessThan(100_001);
        expect(list.at(-1)).toBe("[Truncated]");
    });

    it("takes any thrown value", () => {
        expect(serializeError("boom")).toStrictEqual({
            name: "Error",
            message: "boom",
        });
        expect(serializeError({ error: "no", token: "t" })).toStrictEqual({
            name: "Error",
            message: "no",
            cause: { error: "no" },
        });
    });

    it.each([-1, 1.5, Number.NaN, 501, Number.POSITIVE_INFINITY])(
        "refuses maxDepth %s",
        (maxDepth) => {
            expect(() => serializeError(new Error("x"), { maxDepth })).toThrow(
                RangeError,
            );
        },
    );

    it("marks what is past 100,000 values", () => {
        const wide = Object.fromEntries(
            Array.from({ length: 100_000 }, (_, index) => [`k${index}`, 1]),
        );
        const data = serializeError(
            Object.assign(new Error("x"), { wide, status: 500, id: "r" }),
        );
        expect(Object.values(data.wide as object).at(-1)).toBe("[Truncated]");
        expect(data.status).toBe("[Truncated]");
        expect(data).not.toHaveProperty("id");
        expect(data).not.toHaveProperty("cause");
    });

    it("leaves out connection strings, passcodes, JWTs and auth", () => {
        const data = serializeError(
            Object.assign(new Error("x"), {
                auth: "user:pass",
                connectionString: "a",
                DB_CONNECTION_STRING: "b",
                passcode: "c",
                jwt: "d",
                userJwt: "e",
                author: "ann",
            }),
        );
        expect(data).toEqual({ name: "Error", message: "x", author: "ann" });
    });

    it.each([
        "Error: Boom\n    at run (/srv/app.js:1:2)",
        "run@https://app.test/main.js:1:2\n@https://app.test/main.js:3:4",
        "first line\nsecond line",
        "at run (/srv/app.js:1:2)",
        "at /srv/app.js:1:2",
        "at new Promise (<anonymous>)",
        "run@[native code]",
    ])("leaves the stack %j of a plain object out", (stack) => {
        const body = { message: "Boom", stack };
        const inputs = [
            body,
            new Error("outer", { cause: body }),
            Object.assign(new Error("x"), { upstream: { name: "E", stack } }),
            { stack, status: 500 },
            new Map([["stack", stack]]),
        ];
        for (const input of inputs) {
            expect(JSON.stringify(serializeError(input))).not.toContain(
                JSON.stringify(stack).slice(1, -1),
            );
        }
        expect(
            serializeError(body, { includeStack: true }).cause,
        ).toStrictEqual(body);
    });

    it("keeps a `stack` that is no trace", () => {
        expect(
            serializeError({ stack: "node", status: 500 }).cause,
        ).toStrictEqual({ stack: "node", status: 500 });
        expect(serializeError({ stack: ["a", "b"] }).cause).toStrictEqual({
            stack: ["a", "b"],
        });
    });

    it.each([{ message: "Boom" }, { name: "Boom" }])(
        "leaves any text `stack` out next to %j",
        (body) => {
            const data = serializeError({ ...body, stack: "node" });
            expect(data.cause).toStrictEqual(body);
        },
    );

    it.each(["stackTrace", "componentStack"])(
        "treats `%s` as `stack`",
        (key) => {
            const trace = "\n    at App\n    at Root";
            const thrown = Object.assign(new Error("x"), {
                [key]: trace,
                info: { [key]: trace },
            });

            expect(serializeError(thrown)).toStrictEqual({
                name: "Error",
                message: "x",
                info: {},
            });
            expect(
                serializeError(thrown, { includeStack: true }),
            ).toMatchObject({ [key]: trace, info: { [key]: trace } });
            expect(serializeError({ [key]: "node" }).cause).toStrictEqual({
                [key]: "node",
            });
        },
    );

    it("keeps aggregated errors one level below their error", () => {
        const error = new AggregateError([new Error("a"), "b"], "all");
        expect(serializeError(error, { maxDepth: 1 }).errors).toStrictEqual([
            { name: "Error", message: "a" },
            "b",
        ]);
        expect(serializeError(error, { maxDepth: 0 }).errors).toStrictEqual([
            "[Truncated]",
            "b",
        ]);
    });

    it("accepts a maxDepth of 500", () => {
        let error = new Error("leaf");
        for (let index = 0; index < 500; index += 1) {
            error = new Error("up", { cause: error });
        }
        const text = JSON.stringify(serializeError(error, { maxDepth: 500 }));
        expect(text).toContain("leaf");
        expect(text).not.toContain("[Truncated]");
    });

    it("leaves out `apiKeys`, not `tokens`", () => {
        const data = serializeError(
            Object.assign(new Error("x"), {
                apiKeys: ["k"],
                "x-api-keys": "k",
                tokens: 5,
            }),
        );
        expect(data).toEqual({ name: "Error", message: "x", tokens: 5 });
    });

    it("writes Headers as an object without the secret ones", () => {
        const headers = new Headers({
            accept: "json",
            authorization: "Bearer t",
            cookie: "a=1",
            "x-api-key": "k",
        });
        const data = serializeError(Object.assign(new Error("x"), { headers }));
        expect(data.headers).toStrictEqual({ accept: "json" });
    });

    it("writes a Map as an object or a list of entries, a Set as a list", () => {
        const data = serializeError(
            Object.assign(new Error("x"), {
                byName: new Map([
                    ["ann", 1],
                    ["password", 2],
                ]),
                byId: new Map<unknown, string>([
                    [7, "a"],
                    ["token", "b"],
                ]),
                tags: new Set(["a"]),
            }),
        );
        expect(data).toMatchObject({ tags: ["a"] });
        expect(data.byName).toEqual({ ann: 1 });
        expect(data.byId).toEqual([[7, "a"]]);
    });
});
