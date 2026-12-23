import { describe, expect, it } from "vitest";
import { restoreText } from "../restore-text/restore-text.js";
import { redactObject } from "./redact-object.js";

/** The copy `redactObject` makes of `value`. */
function copyOf(value: unknown): unknown {
    return redactObject({ value }).value;
}

describe("redactObject", () => {
    it("hides secret keys and searches other strings", () => {
        const request = Object.freeze({
            method: "POST",
            url: "/login?access_token=abc&page=2",
            headers: Object.freeze({
                Authorization: "Bearer abc",
                "set-cookie": ["sid=1"],
                "X-API-Key": "k",
                host: "example.com",
            }),
            body: { password: 1234, client_secret: "s", mail: "a@b.co" },
            tokenCount: 7,
            errorCode: "code",
            hasPassword: true,
            apiKey: null,
        });
        const { value, vault, findings } = redactObject({ value: request });
        expect(value).toEqual({
            method: "POST",
            url: "/login?access_token=[SECRET_1]&page=2",
            headers: {
                Authorization: "[REDACTED]",
                "set-cookie": "[REDACTED]",
                "X-API-Key": "[REDACTED]",
                host: "example.com",
            },
            body: {
                password: "[REDACTED]",
                client_secret: "[REDACTED]",
                mail: "[EMAIL_1]",
            },
            tokenCount: 7,
            errorCode: "code",
            hasPassword: true,
            apiKey: null,
        });
        expect(vault).toEqual({ "[SECRET_1]": "abc", "[EMAIL_1]": "a@b.co" });
        expect(findings).toContainEqual({
            kind: "email",
            path: ["body", "mail"],
            replacement: "[EMAIL_1]",
            start: 0,
            end: 6,
        });
        expect(findings).toContainEqual({
            kind: "sensitiveKey",
            path: ["body", "password"],
            replacement: "[REDACTED]",
        });
        expect(restoreText({ text: "[EMAIL_1]", vault })).toBe("a@b.co");
    });

    it("hides header pairs, raw headers and named values", () => {
        expect(
            copyOf({
                pairs: [
                    ["Cookie", "a=1"],
                    ["Accept", "text/html"],
                ],
                rawHeaders: ["Authorization", "x", "Host", "example.com"],
                har: [
                    { name: "authorization", value: "x" },
                    { key: "page", value: "2" },
                ],
                fields: ["password", "email"],
            }),
        ).toEqual({
            pairs: [
                ["Cookie", "[REDACTED]"],
                ["Accept", "text/html"],
            ],
            rawHeaders: ["Authorization", "[REDACTED]", "Host", "example.com"],
            har: [
                { name: "authorization", value: "[REDACTED]" },
                { key: "page", value: "2" },
            ],
            fields: ["password", "email"],
        });
    });

    it("copies errors, maps, sets, dates and boxed values to plain data", () => {
        const error = Object.assign(new TypeError("mail a@b.co"), {
            config: { headers: { authorization: "x" } },
            cause: new Error("inner"),
        });
        const copied = copyOf(error) as Record<string, unknown>;
        expect(copied).toMatchObject({
            name: "TypeError",
            message: "mail [EMAIL_1]",
            config: { headers: { authorization: "[REDACTED]" } },
            cause: { name: "Error", message: "inner" },
        });
        expect(typeof copied.stack).toBe("string");
        expect(
            copyOf({
                map: new Map([["password", "x"]]),
                headers: new Headers({ cookie: "a", accept: "b" }),
                query: new URLSearchParams("a=1&a=2&token=3"),
                set: new Set(["a@b.co"]),
                date: new Date(0),
                badDate: new Date(Number.NaN),
                url: new URL("https://u:p@example.com/"),
                pattern: /a/g,
                boxed: new String("x"),
                big: 1n,
            }),
        ).toEqual({
            map: { password: "[REDACTED]" },
            headers: { cookie: "[REDACTED]", accept: "b" },
            query: { a: ["1", "2"], token: "[REDACTED]" },
            set: ["[EMAIL_1]"],
            date: "1970-01-01T00:00:00.000Z",
            badDate: "Invalid Date",
            url: "https://u:[SECRET_1]@example.com/",
            pattern: "/a/g",
            boxed: "x",
            big: 1n,
        });
    });

    it("uses toJSON and own properties of other objects", () => {
        class User {
            password = "x";
            name = "Jane";
        }
        const document = { internal: 1, toJSON: () => new User() };
        expect(
            copyOf([new User(), document, { toJSON: () => "a@b.co" }]),
        ).toEqual([
            { password: "[REDACTED]", name: "Jane" },
            { password: "[REDACTED]", name: "Jane" },
            "[EMAIL_1]",
        ]);
    });

    it("says what it cannot read", () => {
        const cycle: Record<string, unknown> = {};
        cycle.self = cycle;
        const shared = { a: 1 };
        const revoked = Proxy.revocable({}, {});
        revoked.revoke();
        expect(
            copyOf({
                cycle,
                twice: [shared, shared],
                call: () => 1,
                symbol: Symbol("x"),
                bytes: new Uint8Array(2),
                buffer: new ArrayBuffer(2),
                promise: Promise.resolve(1),
                revoked: revoked.proxy,
                getter: {
                    get broken(): string {
                        throw new Error("no");
                    },
                },
                thrower: {
                    toJSON: () => {
                        throw new Error("no");
                    },
                },
            }),
        ).toEqual({
            cycle: { self: "[Circular]" },
            twice: [{ a: 1 }, { a: 1 }],
            call: "[Function]",
            symbol: "[Symbol]",
            bytes: "[Binary]",
            buffer: "[Binary]",
            promise: "[Unreadable]",
            revoked: "[Unreadable]",
            getter: { broken: "[Unreadable]" },
            thrower: "[Unreadable]",
        });

        let deep: unknown = "end";
        for (let level = 0; level < 100_000; level += 1) deep = [deep];
        expect(JSON.stringify(copyOf(deep))).toContain("[Too deep]");
    });

    it("hides keys that hold private values and keeps them apart", () => {
        const { value } = redactObject({
            value: { "a@b.co": 1, "c@d.co": 2, __proto__x: 3 },
            replacement: "*",
        });
        expect(value).toEqual({ "*": 1, "* 2": 2, __proto__x: 3 });
        const parsed: unknown = JSON.parse('{"__proto__":{"token":"x"}}');
        expect(JSON.stringify(copyOf(parsed))).toBe(
            '{"__proto__":{"token":"[REDACTED]"}}',
        );
    });

    it("takes the options", () => {
        const value = {
            pin: "4821",
            otp: 5,
            text: "a@b.co ID-7 /a?token=x",
        };
        const result = redactObject({
            value,
            keys: ["P_IN"],
            kinds: ["email"],
            detectors: [{ kind: "id", find: () => [{ start: 7, end: 11 }] }],
            replacement: (kind, secret) => `<${kind}:${secret.length}>`,
        });
        expect(result.value).toEqual({
            pin: "<sensitiveKey:4>",
            otp: "[REDACTED]",
            text: "<email:6> <id:4> /a?token=x",
        });
        expect(result.vault).toEqual({});
        expect(
            redactObject({ value: "a@b.co", vault: { "[EMAIL_1]": "x@y.co" } })
                .value,
        ).toBe("[EMAIL_2]");
    });

    it("finishes large inputs quickly", () => {
        const list = Array.from({ length: 20_000 }, (_, index) => ({
            id: index,
            note: "plain",
        }));
        for (const value of [
            list,
            "/a?b=1".repeat(20_000),
            "//@".repeat(30_000),
        ]) {
            const started = performance.now();
            redactObject({ value });
            expect(performance.now() - started).toBeLessThan(3000);
        }
    });

    it("redacts each key once when keys are hidden by one text", () => {
        let calls = 0;
        const { value, findings } = redactObject({
            value: { "a@x.com": 1, "b@x.com": 2, "c@x.com": 3 },
            replacement: () => {
                calls += 1;

                return "***";
            },
        });
        expect(value).toEqual({ "***": 1, "*** 2": 2, "*** 3": 3 });
        expect(findings).toHaveLength(3);
        expect(calls).toBe(3);
    });

    it("finishes many keys hidden by one text quickly", () => {
        const many = Object.fromEntries(
            Array.from({ length: 5000 }, (_, i) => [`u${i}@x.com`, i]),
        );
        const started = Date.now();
        const { findings } = redactObject({ value: many, replacement: "***" });
        expect(findings).toHaveLength(5000);
        expect(Date.now() - started).toBeLessThan(3000);
    });

    it("marks files and shared memory as binary", () => {
        const value = [
            new Blob(["a"]),
            new File(["abc"], "a.txt"),
            new SharedArrayBuffer(2),
        ];
        expect(redactObject({ value }).value).toEqual([
            "[Binary]",
            "[Binary]",
            "[Binary]",
        ]);
    });

    it("copies an error from its own toJSON, with its name and stack", () => {
        class RequestError extends Error {
            request = { internal: true };

            toJSON(): unknown {
                return { message: this.message, password: "hunter2" };
            }
        }
        const error = new RequestError("failed for a@b.co");
        const { value } = redactObject({ value: error });
        expect(Object.keys(value as object)).toEqual([
            "name",
            "message",
            "password",
            "stack",
        ]);
        expect(value).toMatchObject({
            name: "Error",
            message: "failed for [EMAIL_1]",
            password: "[REDACTED]",
        });

        const short = Object.assign(new Error("long"), {
            toJSON: () => "short",
        });
        expect(redactObject({ value: short }).value).toMatchObject({
            name: "Error",
            message: "short",
        });
    });

    it("copies an object held in many places once", () => {
        const students = Array.from({ length: 6 }, () => ({
            courses: [] as object[],
        }));
        const courses = Array.from({ length: 6 }, () => ({
            students: [] as object[],
            mail: "a@b.co",
        }));
        for (const student of students) {
            for (const course of courses) {
                student.courses.push(course);
                course.students.push(student);
            }
        }
        const { value, findings } = redactObject({ value: students });
        expect(findings).toHaveLength(6);
        expect(JSON.stringify(value).length).toBeLessThan(100_000);

        const shared = { mail: "a@b.co" };
        const copy = copyOf([shared, shared]) as object[];
        expect(copy[0]).toEqual({ mail: "[EMAIL_1]" });
        expect(copy[1]).toBe(copy[0]);
    });

    it("hides a header pair also when it was first copied elsewhere", () => {
        const pair = ["authorization", "abc"];
        const raw = ["cookie", "sid=1"];
        expect(
            copyOf({ first: pair, raw, headers: [pair], rawHeaders: raw }),
        ).toEqual({
            first: ["authorization", "abc"],
            raw: ["cookie", "sid=1"],
            headers: [["authorization", "[REDACTED]"]],
            rawHeaders: ["cookie", "[REDACTED]"],
        });
    });

    it.each([
        ["GET /cb?code=abc, ok", "GET /cb?code=[SECRET_1], ok"],
        ["(url=/cb?token=abc) done", "(url=/cb?token=[SECRET_1]) done"],
        ["see /cb?token=abc.", "see /cb?token=[SECRET_1]."],
        ["/cb?token=abc; /cb?code=.", "/cb?token=[SECRET_1]; /cb?code=."],
        ["/cb?token=a.b", "/cb?token=[SECRET_1]"],
    ])("leaves the mark that ends a clause in %s", (text, expected) => {
        expect(copyOf(text)).toBe(expected);
    });

    it("copies a request and a response without their bodies", () => {
        const request = new Request("https://example.com/a?token=abc", {
            method: "POST",
            headers: { authorization: "Bearer abc", accept: "text/html" },
            body: "secret",
        });
        expect(copyOf(request)).toEqual({
            method: "POST",
            url: "https://example.com/a?token=[SECRET_1]",
            headers: {
                accept: "text/html",
                authorization: "[REDACTED]",
                "content-type": "text/plain;charset=UTF-8",
            },
        });
        const response = new Response("secret", {
            status: 401,
            headers: { "set-cookie": "sid=1" },
        });
        expect(copyOf(response)).toMatchObject({
            url: "",
            status: 401,
            headers: { "set-cookie": "[REDACTED]" },
        });
    });
});

describe("redactObject, loops and plural names", () => {
    it("writes each object of a loop once", () => {
        const nodes = Array.from(
            { length: 30 },
            (): Record<string, unknown> => ({}),
        );
        for (const node of nodes) {
            nodes.forEach((other, index) => {
                node[`n${index}`] = other;
            });
        }
        const { value } = redactObject({ value: nodes });
        expect(JSON.stringify(value).length).toBeLessThan(20_000);
    });

    it("marks a later reference to an object of a loop", () => {
        const first: Record<string, unknown> = {};
        const second = { back: first };
        const third = { on: second };
        first.second = second;
        first.third = third;
        const own: Record<string, unknown> = {};
        own.own = own;
        const shared = { a: 1 };

        expect(
            redactObject({
                value: [first, second, third, third, own, own, shared, shared],
            }).value,
        ).toEqual([
            { second: { back: "[Circular]" }, third: { on: "[Circular]" } },
            "[Circular]",
            "[Circular]",
            "[Circular]",
            { own: "[Circular]" },
            "[Circular]",
            { a: 1 },
            { a: 1 },
        ]);
    });

    it("hides plural key names, but not tokens", () => {
        expect(
            redactObject({
                value: {
                    apiKeys: ["a"],
                    api_keys: "b",
                    privateKeys: ["c"],
                    tokens: 3,
                },
            }).value,
        ).toEqual({
            apiKeys: "[REDACTED]",
            api_keys: "[REDACTED]",
            privateKeys: "[REDACTED]",
            tokens: 3,
        });
    });
    it("hides secret parameters of a form body", () => {
        const { value } = redactObject({
            value: ["password=hunter2&user=a", "a=1&token=x#y&b=2", "a=1&b=2"],
        });

        expect(value).toEqual([
            "password=[SECRET_1]&user=a",
            "a=1&token=[SECRET_2]&b=2",
            "a=1&b=2",
        ]);
    });

    it("reads only a whole string as a form body", () => {
        const text = "set password=hunter2&user=a";

        expect(redactObject({ value: text }).value).toBe(text);
    });

    it("keeps the times of a log with phone countries", () => {
        const value = { createdAt: "2024-01-15 10:30:00" };

        expect(redactObject({ value, phoneCountries: ["IN"] }).value).toEqual(
            value,
        );
    });
});
