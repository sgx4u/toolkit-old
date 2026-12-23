import { bytesToBigInt } from "../utils/bytes.util.js";
import { readRandomBytes } from "../utils/random.util.js";
import { readTime } from "../utils/time.util.js";
import { formatUlid, maximumUlidTime } from "../utils/ulid.util.js";
import type { CreateUlidFactoryArgumentsType } from "./create-ulid-factory.type.js";

/**
 * Makes a function whose ULIDs always increase.
 *
 * In a new millisecond the 80 random bits are drawn again. Within the same
 * millisecond, and when the clock steps back, the last time is kept and the
 * random part goes up by one, as the ULID specification says. The next id of
 * such a run can therefore be guessed: do not use one as a secret. The order
 * holds for the ids of one function, not across functions, processes or
 * servers.
 *
 * @throws {RangeError} From the returned function, when `now` gives a
 * negative time, a time past 48 bits or `NaN`, or when the random part is
 * full.
 * @throws {Error} From the returned function, when the runtime has no
 * `crypto.getRandomValues`.
 * @example
 * const createId = createUlidFactory({
 *     now: () => 1469918176385,
 *     random: (byteLength) => new Uint8Array(byteLength),
 * });
 * createId() // "01ARYZ6S410000000000000000"
 * createId() // "01ARYZ6S410000000000000001"
 * @see {@link createUlid} One ULID, without the order within a millisecond.
 * @see {@link createUuidV7Factory} The same for UUIDs.
 */
export function createUlidFactory({
    now,
    random,
}: CreateUlidFactoryArgumentsType = {}): () => string {
    const functionName = "createUlidFactory";
    let lastTime = -1;
    let randomness = 0n;

    return function createNextUlid(): string {
        const time = readTime({
            functionName,
            now,
            minimum: 0,
            maximum: maximumUlidTime,
        });
        if (time > lastTime) {
            lastTime = time;
            randomness = bytesToBigInt(
                readRandomBytes({ byteLength: 10, functionName, random }),
            );
        } else if (randomness === (1n << 80n) - 1n) {
            throw new RangeError(
                `${functionName}: now must be a later millisecond, received ${time} with the random part full`,
            );
        } else {
            randomness += 1n;
        }

        return formatUlid({ time: lastTime, randomness });
    };
}
