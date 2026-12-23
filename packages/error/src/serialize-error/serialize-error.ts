import { toError } from "../to-error/to-error.js";
import { toJsonData } from "../utils/json.util.js";
import type {
    SerializedErrorType,
    SerializeErrorOptionsType,
} from "./serialize-error.type.js";

/**
 * Writes an error as JSON-safe data, for a log, a queue or an answer, with its
 * causes and aggregated errors.
 *
 * A value that is not an error is turned into one first, as `toError` does. The
 * data holds `name`, `message`, `code`, `cause`, `errors` and the own
 * properties of each error. The `toJSON` of an error is ignored. Without
 * `includeStack`, a text `stack`, `stackTrace` or `componentStack` of any
 * object is left out too when it holds a stack trace or the object has a text
 * `message` or `name`, so `stack: "node"` alone is kept. A property whose key
 * looks like a secret is left out at every level: a key with `password`,
 * `passcode`, `secret`, `authorization`, `cookie`, `credential`, `privateKey`
 * or `connectionString` in it, one that ends in `token`, `jwt`, `apiKey`,
 * `apiKeys`, `accessKey`, `sessionId` or `pwd`, and the key `auth`, in any
 * case and with `-` or `_`.
 * Messages and other texts are not scanned. A cycle becomes `"[Circular]"`, and
 * what is below `maxDepth`, or past 100,000 values, becomes `"[Truncated]"`.
 * Functions are left out, a `bigint` becomes text and a `Date` ISO text. A
 * `Set` becomes a list, and a `Map` an object, or a list of entries when a key
 * is not text. `Headers` become an object. The error is not changed.
 *
 * @throws {RangeError} When `maxDepth` is not a whole number from 0 to 500.
 *
 * @example
 * serializeError(new TypeError("Bad id", { cause: new Error("empty") }))
 * // { name: "TypeError", message: "Bad id",
 * //   cause: { name: "Error", message: "empty" } }
 *
 * @example
 * serializeError(Object.assign(new Error("Refused"), { apiKey: "k", status: 401 }))
 * // { name: "Error", message: "Refused", status: 401 }
 *
 * @see {@link deserializeError}
 * @see {@link formatError}
 */
export function serializeError(
    error: unknown,
    { includeStack = false, maxDepth = 10 }: SerializeErrorOptionsType = {},
): SerializedErrorType {
    if (!Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 500) {
        throw new RangeError(
            `serializeError: maxDepth must be a whole number from 0 to 500, received ${maxDepth}`,
        );
    }

    return toJsonData(toError(error), {
        includeStack,
        maxDepth,
    }) as SerializedErrorType;
}
