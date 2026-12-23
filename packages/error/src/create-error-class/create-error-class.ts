import { isErrorValue, readProperty } from "../utils/value.util.js";
import type {
    CreateErrorClassArgumentsType,
    ErrorClassType,
} from "./create-error-class.type.js";

/**
 * Creates an error class with a fixed `name` and `code` and typed `details`.
 *
 * The class extends `Error` and is built with a message and, optionally,
 * `details` and `cause`. Its `is` guard answers `true` for any error with the
 * same name and code, so it also knows an error from another copy of the code,
 * from another realm, or rebuilt by `deserializeError`. Two classes with the
 * same name and code are therefore one to it. `is` does not check the
 * details.
 *
 * @example
 * const NotFoundError = createErrorClass<{ id: string }>({
 *     name: "NotFoundError",
 *     code: "NOT_FOUND",
 * });
 * const error = new NotFoundError("No such user", { details: { id: "7" } });
 * String(error) // "NotFoundError: No such user"
 * NotFoundError.is(error) // true
 *
 * @see {@link findCause}
 * @see {@link serializeError}
 */
export function createErrorClass<Details = undefined>({
    name,
    code,
}: CreateErrorClassArgumentsType): ErrorClassType<Details> {
    class CustomError extends Error {
        readonly code = code;
        readonly details: unknown;

        constructor(
            message: string,
            options?: { cause?: unknown; details?: unknown },
        ) {
            super(
                message,
                options && "cause" in options
                    ? { cause: options.cause }
                    : undefined,
            );
            this.details = options?.details;
        }

        static is(value: unknown): boolean {
            return (
                isErrorValue(value) &&
                readProperty(value, "name") === name &&
                readProperty(value, "code") === code
            );
        }
    }
    // On the prototype, so that the stack of an error starts with the name.
    Object.defineProperty(CustomError.prototype, "name", {
        value: name,
        writable: true,
        configurable: true,
    });
    Object.defineProperty(CustomError, "name", { value: name });

    return CustomError as unknown as ErrorClassType<Details>;
}
