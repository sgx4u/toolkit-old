import { describe, expect, it } from "vitest";
import * as errorPackage from "./index.js";

/**
 * The input sweep: every export is called with awkward values its types allow.
 * A call may only return, or throw what the function documents. Some objects are
 * frozen, so a mutation of those fails too.
 */

const revoked = Proxy.revocable({}, {});
revoked.revoke();

const cycle: Record<string, unknown> = { name: "Error", message: "x" };
cycle.cause = cycle;
cycle.errors = [cycle];

const awkwardValues: unknown[] = [
    undefined,
    null,
    true,
    0,
    Number.NaN,
    10n,
    Symbol("s"),
    "",
    "\uD800",
    "x".repeat(10_000),
    () => 1,
    Object.create(null),
    Object.freeze({ name: "Error", message: "x", errors: 1, cause: 2 }),
    cycle,
    revoked.proxy,
    Object.freeze([]),
    new Date(Number.NaN),
    new Map(),
    Object.freeze(new Error("x")),
    Object.freeze(new AggregateError([undefined], "")),
    Object.freeze({
        get message(): never {
            throw new Error("getter");
        },
    }),
];

/** How each export is called with one awkward value, and what it may throw. */
const calls: Record<
    string,
    { call: (value: unknown) => unknown; throws?: boolean }
> = {
    assertNever: {
        call: (value) => errorPackage.assertNever(value as never),
        throws: true,
    },
    attempt: { call: (value) => errorPackage.attempt(() => value) },
    attemptAsync: {
        call: (value) => errorPackage.attemptAsync(() => value),
    },
    combineResults: {
        call: (value) =>
            errorPackage.combineResults([{ ok: false, error: value }]),
    },
    createErrorClass: {
        call: (value) => {
            const Made = errorPackage.createErrorClass<unknown>({
                name: "Made",
                code: "M",
            });
            return Made.is(new Made("x", { details: value, cause: value }));
        },
    },
    deserializeError: { call: (value) => errorPackage.deserializeError(value) },
    ensure: {
        call: (value) => errorPackage.ensure(value, "missing"),
        throws: true,
    },
    findCause: {
        call: (value) =>
            errorPackage.findCause({ error: value, match: TypeError }),
    },
    flattenAggregateError: {
        call: (value) => errorPackage.flattenAggregateError(value),
    },
    formatError: {
        call: (value) =>
            errorPackage.formatError(value, { includeStack: true }),
    },
    getErrorCauses: { call: (value) => errorPackage.getErrorCauses(value) },
    getErrorMessage: { call: (value) => errorPackage.getErrorMessage(value) },
    invariant: {
        call: (value) => {
            errorPackage.invariant(value, "false");
        },
        throws: true,
    },
    isErrorWithCode: { call: (value) => errorPackage.isErrorWithCode(value) },
    serializeError: { call: (value) => errorPackage.serializeError(value) },
    toError: { call: (value) => errorPackage.toError(value) },
    unwrap: {
        call: (value) => errorPackage.unwrap({ ok: false, error: value }),
        throws: true,
    },
};

describe("input sweep", () => {
    it("has a call for every export", () => {
        expect(Object.keys(calls).sort()).toEqual(
            Object.keys(errorPackage).sort(),
        );
    });

    it.each(Object.entries(calls))(
        "%s handles awkward input",
        async (_, { call, throws = false }) => {
            for (const value of awkwardValues) {
                try {
                    await call(value);
                } catch (error) {
                    if (!throws) throw error;
                }
            }
        },
    );
});
