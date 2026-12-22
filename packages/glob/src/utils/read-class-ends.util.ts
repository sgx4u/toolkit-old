/** Matches one POSIX class name, such as `[:digit:]`, where it is read. */
export const posixClassPattern: RegExp =
    /\[:(alnum|alpha|ascii|blank|cntrl|digit|graph|lower|print|punct|space|upper|word|xdigit):\]/y;

/**
 * Finds, for every `[` of a glob, the index after the `]` that closes its
 * class, or `-1` when the class is unclosed.
 *
 * One pass from the end, so a long run of unclosed `[` stays linear.
 */
export function readClassEnds(pattern: string): Int32Array {
    const length = pattern.length;
    const closeFrom = new Int32Array(length + 2).fill(-1);
    for (let index = length - 1; index >= 0; index -= 1) {
        const character = pattern.charAt(index);
        if (character === "]") closeFrom[index] = index;
        else if (character === "\\") {
            closeFrom[index] = closeFrom[index + 2] as number;
        } else {
            closeFrom[index] = closeFrom[
                index + readPosixLength(pattern, index)
            ] as number;
        }
    }

    const ends = new Int32Array(length).fill(-1);
    for (let start = 0; start < length; start += 1) {
        if (pattern.charAt(start) !== "[") continue;
        let index = start + 1;
        if (pattern.charAt(index) === "!" || pattern.charAt(index) === "^") {
            index += 1;
        }
        // A `]` in the first place is a member of the class.
        if (pattern.charAt(index) === "]") index += 1;
        const close = index < length ? (closeFrom[index] as number) : -1;
        if (close >= 0) ends[start] = close + 1;
    }

    return ends;
}

/** Length of the POSIX class name at `index`, or `1` when there is none. */
function readPosixLength(pattern: string, index: number): number {
    posixClassPattern.lastIndex = index;

    return posixClassPattern.exec(pattern)?.[0].length ?? 1;
}
