import { describe, expect, it } from "vitest";
import { maskValues } from "./mask-values.js";

describe("maskValues", () => {
    it("masks keys at any depth", () => {
        const object = Object.freeze({
            user: "ann",
            auth: Object.freeze({ token: "abc" }),
            list: [{ token: "d" }],
        });

        expect(maskValues({ object, keys: ["token"] })).toEqual({
            user: "ann",
            auth: { token: "***" },
            list: [{ token: "***" }],
        });
    });

    it("masks paths with a chosen text", () => {
        expect(
            maskValues({
                object: { card: ["4111", "x"] },
                paths: ["card[0]", "card.9"],
                mask: "-",
            }),
        ).toEqual({ card: ["-", "x"] });
    });

    it("masks inside a cycle and below the depth limit", () => {
        const object: Record<string, unknown> = { token: "a" };
        object["self"] = object;
        const result = maskValues({ object, keys: ["token"] });

        expect(result["self"]).toBe(result);

        let deep: Record<string, unknown> = { token: "secret" };
        for (let level = 0; level < 600; level += 1) deep = { next: deep };
        expect(
            JSON.stringify(maskValues({ object: deep, keys: ["token"] })),
        ).not.toContain("secret");
    });

    it("masks inside class instances, which become plain objects", () => {
        class User {
            name = "Ann";
            password = "x";
            auth = { token: "t" };
        }
        const result = maskValues({
            object: { users: [new User()] },
            keys: ["password"],
            paths: ["users[0].auth.token"],
        });

        expect(result).toStrictEqual({
            users: [{ name: "Ann", password: "***", auth: { token: "***" } }],
        });
        expect(
            maskValues({ object: new User(), keys: ["password"] }),
        ).toStrictEqual({ name: "Ann", password: "***", auth: { token: "t" } });
    });

    it("reads an instance through toJSON and keeps the message of an error", () => {
        class Account {
            hash = "h";
            token = "t";
            toJSON(): object {
                return { token: this.token };
            }
        }
        class Own {
            token = "t";
            toJSON(): this {
                return this;
            }
        }
        const error = Object.assign(new Error("failed"), { token: "t" });
        const result = maskValues({
            object: { account: new Account(), own: new Own(), error },
            keys: ["token"],
        });

        expect(result.account).toStrictEqual({ token: "***" });
        expect(result.own).toStrictEqual({ token: "***" });
        expect(result.error).toMatchObject({
            name: "Error",
            message: "failed",
            token: "***",
        });
    });

    it("keeps built-in values as they are", () => {
        const object = {
            at: new Date(0),
            url: new URL("https://example.com"),
            map: new Map(),
            bytes: new Uint8Array([1]),
            run: (): void => {},
        };
        const result = maskValues({ object, keys: ["password"] });

        expect(result.at).toBe(object.at);
        expect(result.url).toBe(object.url);
        expect(result.map).toBe(object.map);
        expect(result.bytes).toBe(object.bytes);
        expect(result.run).toBe(object.run);
    });

    it.each(["ann", 7, false, null])(
        "puts what toJSON writes, %o, in place of an instance",
        (written) => {
            class User {
                name = "ann";
                password = "s3cret";
                toJSON(): unknown {
                    return written;
                }
            }

            expect(
                maskValues({ object: { u: new User() }, keys: ["password"] }),
            ).toStrictEqual({ u: written });
        },
    );

    it("keeps and masks the cause and the inner errors", () => {
        const error = new Error("failed", { cause: { token: "abc" } });
        const many = new AggregateError([error], "all");

        const result = maskValues({
            object: { many },
            keys: ["token", "stack"],
        }) as unknown as { many: { errors: { cause: unknown }[] } };

        expect(result.many.errors[0]!.cause).toEqual({ token: "***" });
    });

    it("masks a path through an object copied before", () => {
        const user = { id: 1, password: "x" };

        expect(
            maskValues({
                object: { a: user, b: user, c: user },
                paths: ["b.password"],
            }),
        ).toEqual({
            a: { id: 1, password: "x" },
            b: { id: 1, password: "***" },
            c: { id: 1, password: "x" },
        });
    });

    it("masks a path that goes round a loop", () => {
        const user: Record<string, unknown> = { password: "x" };
        user["self"] = user;

        const result = maskValues({
            object: user,
            paths: ["self.password"],
        }) as { self: { password: string } };

        expect(result.self.password).toBe("***");
    });
});
