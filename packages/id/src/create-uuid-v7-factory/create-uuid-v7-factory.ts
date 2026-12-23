import { bytesToBigInt } from "../utils/bytes.util.js";
import { readRandomBytes } from "../utils/random.util.js";
import { readTime } from "../utils/time.util.js";
import {
    formatUuid,
    maximumUuidTime,
    setTimeBytes,
    setUuidVersion,
} from "../utils/uuid.util.js";
import type { CreateUuidV7FactoryArgumentsType } from "./create-uuid-v7-factory.type.js";

const functionName = "createUuidV7Factory";
/** Version 7 has 74 bits after the time that are free to use. */
const randomnessLimit = 1n << 74n;

/**
 * Makes a function whose version 7 UUIDs always increase.
 *
 * Each call gives a UUID that sorts after the one before it, also within one
 * millisecond and when the clock steps back. In a new millisecond the 74 bits
 * after the time are random. Otherwise the last time is kept and a random
 * step of 1 to 4294967296 is added to them, so the next id is not the last
 * one plus one. When the 74 bits are full, the time moves one millisecond
 * ahead, which RFC 9562 allows. The order holds for the ids of one function,
 * not across functions, processes or servers.
 *
 * @throws {RangeError} From the returned function, when `now` gives a
 * negative time, a time past 48 bits or `NaN`.
 * @throws {Error} From the returned function, when the runtime has no
 * `crypto.getRandomValues`.
 * @example
 * const createId = createUuidV7Factory({
 *     now: () => 1645557742000,
 *     random: (byteLength) => new Uint8Array(byteLength),
 * });
 * createId() // "017f22e2-79b0-7000-8000-000000000000"
 * createId() // "017f22e2-79b0-7000-8000-000000000001"
 * @see {@link createUuidV7} One UUID, without the order within a millisecond.
 * @see {@link createUlidFactory} The same for ULIDs.
 */
export function createUuidV7Factory({
    now,
    random,
}: CreateUuidV7FactoryArgumentsType = {}): () => string {
    let lastTime = -1;
    let randomness = 0n;

    return function createNextUuid(): string {
        const time = readTime({
            functionName,
            now,
            minimum: 0,
            maximum: maximumUuidTime,
        });
        if (time > lastTime) {
            lastTime = time;
            randomness = readRandomness(random);
        } else {
            randomness +=
                1n +
                bytesToBigInt(
                    readRandomBytes({ byteLength: 4, functionName, random }),
                );
            if (randomness >= randomnessLimit) {
                lastTime += 1;
                randomness = readRandomness(random);
            }
        }

        return formatOrderedUuid({ time: lastTime, randomness });
    };
}

/** Draws the 74 bits that follow the time. */
function readRandomness(
    random: ((byteLength: number) => Uint8Array) | undefined,
): bigint {
    const bytes = readRandomBytes({ byteLength: 10, functionName, random });

    return bytesToBigInt(bytes) % randomnessLimit;
}

/** Puts the time and the 74 bits around the version and variant bits. */
function formatOrderedUuid({
    randomness,
    time,
}: {
    randomness: bigint;
    time: number;
}): string {
    const high = Number(randomness >> 62n);
    const bytes = new Uint8Array(16);
    let low = randomness & ((1n << 62n) - 1n);
    for (let index = 15; index >= 8; index -= 1) {
        bytes[index] = Number(low & 255n);
        low >>= 8n;
    }
    bytes[6] = high >> 8;
    bytes[7] = high & 255;
    setTimeBytes({ bytes, time });
    setUuidVersion({ bytes, version: 7 });

    return formatUuid(bytes);
}
