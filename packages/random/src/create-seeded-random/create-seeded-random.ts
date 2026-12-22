/**
 * Returns a random source that repeats the same sequence for the same seed.
 *
 * The result works wherever a `random` option is taken. It is the mulberry32
 * generator: quick and even, for tests, games and demos, never for secrets. A
 * number and the text of that number are the same seed.
 *
 * @example
 * createSeededRandom("level-1")() === createSeededRandom("level-1")() // true
 * createSeededRandom(1)() // 0.8317172497045249
 * @see {@link getSecureRandom} The source that cannot be predicted.
 */
export function createSeededRandom(seed: number | string): () => number {
    let state = hashSeed(String(seed));

    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let mixed = state;
        mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
        mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);

        return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
    };
}

/** A 32-bit FNV-1a hash of the seed text. */
function hashSeed(text: string): number {
    let hash = 0x811c9dc5;
    for (let index = 0; index < text.length; index += 1) {
        hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
    }

    return hash >>> 0;
}
