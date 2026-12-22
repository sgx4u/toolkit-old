/**
 * Shared glob parse, Thompson match and regular-expression compile for
 * {@link matchesGlob} and {@link globToRegExp}.
 */

/** Options that change how a glob is read. */
export type GlobMatchOptionsType = {
    dot: boolean;
    ignoreCase: boolean;
};

/** Longest compiled source that `.test` still accepts. */
const maximumGlobRegExpSourceLength = 30_000;

/** Most brace alternatives a pattern may expand into. */
const maximumBraceAlternatives = 256;

/** Deepest `{a,b}` nesting a pattern may use. */
const maximumBraceNesting = 64;

type GlobNodeType =
    | { kind: "empty" }
    | { kind: "emptyAlt" }
    | { kind: "literal"; value: string }
    | { kind: "slash" }
    | { kind: "question" }
    | { kind: "star" }
    | { kind: "starSegment" }
    | { kind: "globstar" }
    | { kind: "globstarSlash" }
    | {
          kind: "characterClass";
          negated: boolean;
          ranges: readonly (readonly [string, string])[];
      }
    | { kind: "concat"; parts: readonly GlobNodeType[] }
    | { kind: "alternate"; options: readonly GlobNodeType[] };

type GlobScanType = {
    classEnd: Int32Array;
    braceClose: Int32Array;
    braceHasComma: Uint8Array;
    maximumBraceNesting: number;
};

type GlobParseResultType = {
    node: GlobNodeType;
    next: number;
    closed: boolean;
};

type GlobWalkCacheType = {
    noClassCloseFrom: number;
    noBraceCloseFrom: number;
    braceCloseByStart: Map<number, number>;
};

type GlobInstructionType =
    | { op: "literal"; value: string; next: number }
    | { op: "slash"; next: number }
    | { op: "question"; next: number }
    | { op: "star"; next: number }
    | { op: "globstar"; slash: boolean; next: number }
    | {
          op: "characterClass";
          negated: boolean;
          ranges: readonly (readonly [string, string])[];
          next: number;
      }
    | { op: "split"; left: number; right: number }
    | { op: "jump"; next: number }
    | { op: "accept" };

/**
 * Reports whether `path` matches `pattern` with the glob rules of
 * {@link matchesGlob}.
 */
export function matchGlobPattern(
    path: string,
    pattern: string,
    options: GlobMatchOptionsType,
): boolean {
    const node = parseGlob(pattern);
    if (node === undefined) return false;
    if (path.length === 0) return canMatchEmptyPath(node);

    return matchInstructions(path, compileGlob(node), options, !options.dot);
}

/**
 * Builds an anchored `RegExp` from the same parse as {@link matchGlobPattern}.
 */
export function compileGlobRegExp(
    pattern: string,
    options: GlobMatchOptionsType,
): RegExp {
    if (pattern.length === 0) {
        return /^$/;
    }
    const node = parseGlob(pattern);
    if (node === undefined) return /(?!)/;
    const body = compileNode(node, options, true);
    const source = canMatchEmptyPath(node) ? `^${body}$` : `^(?!$)${body}$`;
    if (source.length > maximumGlobRegExpSourceLength) {
        return /(?!)/;
    }
    try {
        return new RegExp(source, options.ignoreCase ? "i" : "");
    } catch {
        return /(?!)/;
    }
}

/**
 * Parses a glob into a tree. Braces expand first, so `**` is a globstar
 * only when it is a whole segment of an expanded alternative. Unclosed
 * `[` or `{` is a literal. Past the alternative cap or the brace
 * nesting cap the parse gives `undefined`.
 */
function parseGlob(pattern: string): GlobNodeType | undefined {
    const scan = scanGlob(pattern);
    if (scan.maximumBraceNesting > maximumBraceNesting) return undefined;
    const expanded = expandBraceAlternatives(pattern);
    if (expanded === undefined) return undefined;
    if (expanded.length === 1) {
        return parseExpandedAlternative(expanded[0] as string, pattern);
    }

    const options: GlobNodeType[] = [];
    for (const alternative of expanded) {
        const node = parseExpandedAlternative(alternative, pattern);
        if (node === undefined) return undefined;
        options.push(node);
    }

    return { kind: "alternate", options };
}

/** Parses one expanded alternative. An empty brace option is `emptyAlt`. */
function parseExpandedAlternative(
    alternative: string,
    pattern: string,
): GlobNodeType | undefined {
    if (alternative.length === 0 && pattern.length > 0) {
        return { kind: "emptyAlt" };
    }

    const parsed = parseAlternate(
        alternative,
        0,
        false,
        scanGlob(alternative),
        0,
    );
    if (parsed === undefined) return undefined;

    return parsed.node;
}

/**
 * Records class ends, matching braces and `{a,b}` nesting in one linear
 * scan so later parse steps never rescan the rest of the pattern.
 */
function scanGlob(pattern: string): GlobScanType {
    const length = pattern.length;
    const classEnd = new Int32Array(length);
    const braceClose = new Int32Array(length);
    const braceHasComma = new Uint8Array(length);
    classEnd.fill(-1);
    braceClose.fill(-1);

    const escaped = escapedFlags(pattern);
    const nextClose = new Int32Array(length + 1);
    nextClose[length] = -1;
    let nextBracket = -1;
    for (let index = length - 1; index >= 0; index -= 1) {
        if (pattern.charAt(index) === "]" && escaped[index] === 0) {
            nextBracket = index;
        }
        nextClose[index] = nextBracket;
    }

    for (let index = 0; index < length; index += 1) {
        if (pattern.charAt(index) === "[") {
            classEnd[index] = readClassEnd(pattern, index, nextClose);
        }
    }

    const openBraces: number[] = [];
    let index = 0;
    while (index < length) {
        const character = pattern.charAt(index);
        if (character === "\\") {
            index += index + 1 < length ? 2 : 1;
            continue;
        }
        if (character === "[") {
            const end = classEnd[index] as number;
            index = end >= 0 ? end : index + 1;
            continue;
        }
        if (character === "{") {
            openBraces.push(index);
            index += 1;
            continue;
        }
        if (character === "}") {
            const start = openBraces.pop();
            if (start !== undefined) braceClose[start] = index;
            index += 1;
            continue;
        }
        if (character === "," && openBraces.length > 0) {
            braceHasComma[openBraces[openBraces.length - 1] as number] = 1;
        }
        index += 1;
    }

    return {
        classEnd,
        braceClose,
        braceHasComma,
        maximumBraceNesting: measureBraceNesting(
            pattern,
            classEnd,
            braceClose,
            braceHasComma,
        ),
    };
}

/** Marks each character that a preceding backslash escapes. */
function escapedFlags(pattern: string): Uint8Array {
    const escaped = new Uint8Array(pattern.length);
    let index = 0;
    while (index < pattern.length) {
        if (pattern.charAt(index) === "\\" && index + 1 < pattern.length) {
            escaped[index + 1] = 1;
            index += 2;
            continue;
        }
        index += 1;
    }

    return escaped;
}

/** Index after a closed class at `start`, or `-1` when it is unclosed. */
function readClassEnd(
    pattern: string,
    start: number,
    nextClose: Int32Array,
): number {
    let index = start + 1;
    if (pattern.charAt(index) === "!" || pattern.charAt(index) === "^") {
        index += 1;
    }
    if (pattern.charAt(index) === "]") index += 1;
    if (index >= pattern.length) return -1;
    const closer = nextClose[index] as number;
    if (closer < 0) return -1;

    return closer + 1;
}

/** Deepest nesting of closed `{a,b}` groups. Unclosed `{` is a literal. */
function measureBraceNesting(
    pattern: string,
    classEnd: Int32Array,
    braceClose: Int32Array,
    braceHasComma: Uint8Array,
): number {
    const expandable: boolean[] = [];
    let depth = 0;
    let maximum = 0;
    let index = 0;
    while (index < pattern.length) {
        const character = pattern.charAt(index);
        if (character === "\\") {
            index += index + 1 < pattern.length ? 2 : 1;
            continue;
        }
        if (character === "[") {
            const end = classEnd[index] as number;
            index = end >= 0 ? end : index + 1;
            continue;
        }
        if (character === "{") {
            const nested =
                (braceClose[index] as number) >= 0 &&
                braceHasComma[index] === 1;
            expandable.push(nested);
            if (nested) {
                depth += 1;
                if (depth > maximum) maximum = depth;
            }
            index += 1;
            continue;
        }
        if (character === "}") {
            if (expandable.pop() === true) depth -= 1;
            index += 1;
            continue;
        }
        index += 1;
    }

    return maximum;
}

/**
 * Expands `{a,b}` into separate alternatives. `undefined` means the
 * pattern would pass the alternative cap.
 */
function expandBraceAlternatives(pattern: string): string[] | undefined {
    const finished: string[] = [];
    const pending: string[] = [pattern];
    while (pending.length > 0) {
        const current = pending.pop() as string;
        const group = findExpandableBrace(current);
        if (group === undefined) {
            finished.push(current);
            continue;
        }
        if (
            finished.length + pending.length + group.options.length >
            maximumBraceAlternatives
        ) {
            return undefined;
        }
        for (
            let optionIndex = group.options.length - 1;
            optionIndex >= 0;
            optionIndex -= 1
        ) {
            const option = group.options[optionIndex] as string;
            pending.push(
                `${current.slice(0, group.start)}${option}${current.slice(group.end)}`,
            );
        }
    }

    return finished;
}

/** First `{a,b}` group that can expand, skipping classes and escapes. */
function findExpandableBrace(
    pattern: string,
): { start: number; end: number; options: string[] } | undefined {
    const cache = createWalkCache();
    let index = 0;
    while (index < pattern.length) {
        const character = pattern.charAt(index);
        if (character === "\\") {
            index += index + 1 < pattern.length ? 2 : 1;
            continue;
        }
        if (character === "[") {
            const classEnd = skipCharacterClass(pattern, index, cache);
            index = classEnd ?? index + 1;
            continue;
        }
        if (character === "{") {
            const group = readBraceGroup(pattern, index, cache);
            if (group !== undefined && group.options.length > 1) {
                return group;
            }
            index += 1;
            continue;
        }
        index += 1;
    }

    return undefined;
}

/** Empty walk cache for one brace-expansion pass. */
function createWalkCache(): GlobWalkCacheType {
    return {
        noClassCloseFrom: -1,
        noBraceCloseFrom: -1,
        braceCloseByStart: new Map(),
    };
}

/** Reads `{a,b}` at `start` when it is closed and holds a comma. */
function readBraceGroup(
    pattern: string,
    start: number,
    cache: GlobWalkCacheType,
): { start: number; end: number; options: string[] } | undefined {
    const close = findBraceClose(pattern, start, cache);
    if (close < 0) return undefined;

    const options: string[] = [];
    let optionStart = start + 1;
    let depth = 0;
    let index = start + 1;
    while (index < close) {
        const character = pattern.charAt(index);
        if (character === "\\") {
            index += index + 1 < close ? 2 : 1;
            continue;
        }
        if (character === "[") {
            const classEnd = skipCharacterClass(pattern, index, cache);
            index = classEnd ?? index + 1;
            continue;
        }
        if (character === "{") {
            depth += 1;
            index += 1;
            continue;
        }
        if (character === "}") {
            depth -= 1;
            index += 1;
            continue;
        }
        if (character === "," && depth === 0) {
            options.push(pattern.slice(optionStart, index));
            optionStart = index + 1;
        }
        index += 1;
    }

    options.push(pattern.slice(optionStart, close));
    if (options.length < 2) return undefined;

    return { start, end: close + 1, options };
}

/** Matching `}` for `{` at `start`, recording nested closes on the way. */
function findBraceClose(
    pattern: string,
    start: number,
    cache: GlobWalkCacheType,
): number {
    const cached = cache.braceCloseByStart.get(start);
    if (cached !== undefined) return cached;
    if (cache.noBraceCloseFrom >= 0 && start >= cache.noBraceCloseFrom) {
        return -1;
    }

    const openBraces = [start];
    let index = start + 1;
    while (index < pattern.length) {
        const character = pattern.charAt(index);
        if (character === "\\") {
            index += index + 1 < pattern.length ? 2 : 1;
            continue;
        }
        if (character === "[") {
            const classEnd = skipCharacterClass(pattern, index, cache);
            index = classEnd ?? index + 1;
            continue;
        }
        if (character === "{") {
            openBraces.push(index);
            index += 1;
            continue;
        }
        if (character === "}") {
            const open = openBraces.pop();
            if (open !== undefined) cache.braceCloseByStart.set(open, index);
            if (openBraces.length === 0) return index;
            index += 1;
            continue;
        }
        index += 1;
    }

    cache.noBraceCloseFrom = start;
    cache.braceCloseByStart.set(start, -1);

    return -1;
}

/** Index after a closed `[...]`, or `undefined` when the class is unclosed. */
function skipCharacterClass(
    pattern: string,
    start: number,
    cache: GlobWalkCacheType,
): number | undefined {
    if (cache.noClassCloseFrom >= 0 && start >= cache.noClassCloseFrom) {
        return undefined;
    }

    let index = start + 1;
    if (pattern.charAt(index) === "!" || pattern.charAt(index) === "^") {
        index += 1;
    }
    if (pattern.charAt(index) === "]") index += 1;
    while (index < pattern.length && pattern.charAt(index) !== "]") {
        if (pattern.charAt(index) === "\\" && index + 1 < pattern.length) {
            index += 2;
            continue;
        }
        index += 1;
    }
    if (index >= pattern.length || pattern.charAt(index) !== "]") {
        cache.noClassCloseFrom = start;
        return undefined;
    }

    return index + 1;
}

/** Parses alternatives separated by `,` until `}` or the end. */
function parseAlternate(
    pattern: string,
    start: number,
    inBrace: boolean,
    scan: GlobScanType,
    braceDepth: number,
): GlobParseResultType | undefined {
    const options: GlobNodeType[] = [];
    let index = start;
    while (index <= pattern.length) {
        const part = parseConcat(pattern, index, inBrace, scan, braceDepth);
        if (part === undefined) return undefined;
        options.push(part.node);
        index = part.next;
        if (index < pattern.length && pattern.charAt(index) === ",") {
            index += 1;
            continue;
        }
        break;
    }

    const closed = inBrace && pattern.charAt(index) === "}";
    if (closed) index += 1;

    return {
        node:
            options.length === 1
                ? (options[0] as GlobNodeType)
                : { kind: "alternate", options },
        next: index,
        closed,
    };
}

/** Parses a concatenation until `,`, `}` or the end. */
function parseConcat(
    pattern: string,
    start: number,
    inBrace: boolean,
    scan: GlobScanType,
    braceDepth: number,
): { node: GlobNodeType; next: number } | undefined {
    const parts: GlobNodeType[] = [];
    let index = start;
    while (index < pattern.length) {
        const character = pattern.charAt(index);
        if (character === "," && inBrace) break;
        if (character === "}" && inBrace) break;
        const piece = parsePiece(pattern, index, scan, braceDepth);
        if (piece === undefined) return undefined;
        parts.push(piece.node);
        index = piece.next;
    }

    if (parts.length === 0) {
        return {
            node: { kind: inBrace ? "emptyAlt" : "empty" },
            next: index,
        };
    }
    if (parts.length === 1) {
        return { node: parts[0] as GlobNodeType, next: index };
    }

    return { node: { kind: "concat", parts }, next: index };
}

/** Parses one glob atom at `index`. */
function parsePiece(
    pattern: string,
    index: number,
    scan: GlobScanType,
    braceDepth: number,
): { node: GlobNodeType; next: number } | undefined {
    const character = pattern.charAt(index);
    if (character === "\\") {
        if (index + 1 >= pattern.length) {
            return { node: { kind: "literal", value: "\\" }, next: index + 1 };
        }

        return {
            node: { kind: "literal", value: pattern.charAt(index + 1) },
            next: index + 2,
        };
    }

    if (character === "/") {
        return { node: { kind: "slash" }, next: index + 1 };
    }

    if (character === "?") {
        return { node: { kind: "question" }, next: index + 1 };
    }

    if (character === "*") {
        return parseStar(pattern, index);
    }

    if (character === "[") {
        return parseCharacterClass(pattern, index, scan);
    }

    if (character === "{") {
        return parseBrace(pattern, index, scan, braceDepth);
    }

    return { node: { kind: "literal", value: character }, next: index + 1 };
}

/**
 * `*`, a whole-segment `*`, a whole-segment `**`, or three or more stars
 * as one `*`.
 */
function parseStar(
    pattern: string,
    index: number,
): { node: GlobNodeType; next: number } {
    let end = index + 1;
    while (pattern.charAt(end) === "*") end += 1;
    const starCount = end - index;
    const wholeSegment = isWholeSegmentStar(pattern, index, end);
    if (starCount === 2 && wholeSegment) {
        if (end < pattern.length && pattern.charAt(end) === "/") {
            return { node: { kind: "globstarSlash" }, next: end + 1 };
        }

        return { node: { kind: "globstar" }, next: end };
    }
    if (wholeSegment) {
        return { node: { kind: "starSegment" }, next: end };
    }

    return { node: { kind: "star" }, next: end };
}

/** Whether the stars from `index` to `end` are a whole path segment. */
function isWholeSegmentStar(
    pattern: string,
    index: number,
    end: number,
): boolean {
    const beforeOk = index === 0 || pattern.charAt(index - 1) === "/";
    const afterOk = end >= pattern.length || pattern.charAt(end) === "/";

    return beforeOk && afterOk;
}

/** Parses `[...]`. An unclosed class is a literal `[`. */
function parseCharacterClass(
    pattern: string,
    start: number,
    scan: GlobScanType,
): { node: GlobNodeType; next: number } {
    const end = scan.classEnd[start] as number;
    if (end < 0) {
        return { node: { kind: "literal", value: "[" }, next: start + 1 };
    }

    let index = start + 1;
    let negated = false;
    if (pattern.charAt(index) === "!" || pattern.charAt(index) === "^") {
        negated = true;
        index += 1;
    }

    const ranges: [string, string][] = [];
    if (pattern.charAt(index) === "]") {
        ranges.push(["]", "]"]);
        index += 1;
    }

    const closer = end - 1;
    while (index < closer) {
        const first = readClassCharacter(pattern, index);
        index = first.next;
        if (
            pattern.charAt(index) === "-" &&
            index + 1 < closer &&
            pattern.charAt(index + 1) !== "]"
        ) {
            const last = readClassCharacter(pattern, index + 1);
            ranges.push([first.value, last.value]);
            index = last.next;
        } else {
            ranges.push([first.value, first.value]);
        }
    }

    return {
        node: { kind: "characterClass", negated, ranges },
        next: end,
    };
}

/** One class character, honouring a backslash. */
function readClassCharacter(
    pattern: string,
    index: number,
): { value: string; next: number } {
    if (pattern.charAt(index) === "\\" && index + 1 < pattern.length) {
        return { value: pattern.charAt(index + 1), next: index + 2 };
    }

    return { value: pattern.charAt(index), next: index + 1 };
}

/** Parses `{a,b}` when a matching `}` and a comma exist; otherwise `{`. */
function parseBrace(
    pattern: string,
    start: number,
    scan: GlobScanType,
    braceDepth: number,
): { node: GlobNodeType; next: number } | undefined {
    const close = scan.braceClose[start] as number;
    if (close < 0 || scan.braceHasComma[start] === 0) {
        return { node: { kind: "literal", value: "{" }, next: start + 1 };
    }
    if (braceDepth >= maximumBraceNesting) return undefined;

    const parsed = parseAlternate(
        pattern,
        start + 1,
        true,
        scan,
        braceDepth + 1,
    );
    if (parsed === undefined) return undefined;
    if (!parsed.closed) {
        return { node: { kind: "literal", value: "{" }, next: start + 1 };
    }

    return { node: parsed.node, next: parsed.next };
}

/** Compiles a tree into Thompson instructions. */
function compileGlob(node: GlobNodeType): GlobInstructionType[] {
    const instructions: GlobInstructionType[] = [];
    compileInto(node, instructions);
    instructions.push({ op: "accept" });
    patchAccept(instructions);

    return instructions;
}

/** Appends instructions for `node`. The last instruction's `next` is left open. */
function compileInto(
    node: GlobNodeType,
    instructions: GlobInstructionType[],
): { start: number; ends: number[] } {
    const start = instructions.length;
    if (node.kind === "empty" || node.kind === "emptyAlt") {
        const jump = instructions.length;
        instructions.push({ op: "jump", next: -1 });
        return { start, ends: [jump] };
    }

    if (node.kind === "concat") {
        let previousEnds: number[] | undefined;
        for (const part of node.parts) {
            const compiled = compileInto(part, instructions);
            if (previousEnds !== undefined) {
                patchEnds(instructions, previousEnds, compiled.start);
            }
            previousEnds = compiled.ends;
        }

        return { start, ends: previousEnds ?? [] };
    }

    if (node.kind === "alternate") {
        const split = instructions.length;
        instructions.push({ op: "split", left: -1, right: -1 });
        const ends: number[] = [];
        let previousSplit = split;
        for (let index = 0; index < node.options.length; index += 1) {
            const option = node.options[index] as GlobNodeType;
            if (index === 0) {
                const compiled = compileInto(option, instructions);
                (instructions[split] as { left: number }).left = compiled.start;
                ends.push(...compiled.ends);
            } else if (index === node.options.length - 1) {
                const compiled = compileInto(option, instructions);
                (instructions[previousSplit] as { right: number }).right =
                    compiled.start;
                ends.push(...compiled.ends);
            } else {
                const nextSplit = instructions.length;
                instructions.push({ op: "split", left: -1, right: -1 });
                (instructions[previousSplit] as { right: number }).right =
                    nextSplit;
                const compiled = compileInto(option, instructions);
                (instructions[nextSplit] as { left: number }).left =
                    compiled.start;
                ends.push(...compiled.ends);
                previousSplit = nextSplit;
            }
        }

        return { start: split, ends };
    }

    if (node.kind === "literal") {
        instructions.push({ op: "literal", value: node.value, next: -1 });
        return { start, ends: [start] };
    }
    if (node.kind === "slash") {
        instructions.push({ op: "slash", next: -1 });
        return { start, ends: [start] };
    }
    if (node.kind === "question") {
        instructions.push({ op: "question", next: -1 });
        return { start, ends: [start] };
    }
    if (node.kind === "star") {
        instructions.push({ op: "star", next: -1 });
        return { start, ends: [start] };
    }
    if (node.kind === "starSegment") {
        const first = instructions.length;
        instructions.push({ op: "question", next: -1 });
        const rest = instructions.length;
        instructions.push({ op: "star", next: -1 });
        (instructions[first] as { next: number }).next = rest;
        return { start: first, ends: [rest] };
    }
    if (node.kind === "globstar") {
        instructions.push({ op: "globstar", slash: false, next: -1 });
        return { start, ends: [start] };
    }
    if (node.kind === "globstarSlash") {
        instructions.push({ op: "globstar", slash: true, next: -1 });
        return { start, ends: [start] };
    }

    instructions.push({
        op: "characterClass",
        negated: node.negated,
        ranges: node.ranges,
        next: -1,
    });
    return { start, ends: [start] };
}

/** Points open ends at `target`. */
function patchEnds(
    instructions: GlobInstructionType[],
    ends: readonly number[],
    target: number,
): void {
    for (const end of ends) {
        const instruction = instructions[end];
        if (instruction === undefined) continue;
        if (instruction.op === "split") continue;
        if ("next" in instruction) instruction.next = target;
    }
}

/** Points remaining open ends at the accept instruction. */
function patchAccept(instructions: GlobInstructionType[]): void {
    const accept = instructions.length - 1;
    for (let index = 0; index < accept; index += 1) {
        const instruction = instructions[index];
        if (instruction === undefined) continue;
        if (instruction.op === "split") {
            if (instruction.left < 0) instruction.left = accept;
            if (instruction.right < 0) instruction.right = accept;
            continue;
        }
        if ("next" in instruction && instruction.next < 0) {
            instruction.next = accept;
        }
    }
}

/** Simulates the automaton over `path`. */
function matchInstructions(
    path: string,
    instructions: readonly GlobInstructionType[],
    options: GlobMatchOptionsType,
    enforceDot: boolean,
): boolean {
    let states = addClosure([0], instructions, path, 0, options, enforceDot);
    for (let index = 0; index <= path.length; index += 1) {
        if (index === path.length) {
            return states.includes(instructions.length - 1);
        }

        const character = path.charAt(index);
        const nextStates: number[] = [];
        for (const state of states) {
            const instruction = instructions[state];
            if (instruction === undefined) continue;
            if (
                enforceDot &&
                character === "." &&
                isSegmentStart(path, index) &&
                !startsHiddenSegment(instruction, options)
            ) {
                continue;
            }
            if (
                consumes(instruction, character, path, index, options) &&
                "next" in instruction
            ) {
                nextStates.push(instruction.next);
            }
            if (
                instruction.op === "star" &&
                canStarConsume(character, path, index, options)
            ) {
                nextStates.push(state);
            }
            if (
                instruction.op === "globstar" &&
                canGlobstarConsume(character, path, index, options)
            ) {
                nextStates.push(state);
            }
        }

        states = addClosure(
            nextStates,
            instructions,
            path,
            index + 1,
            options,
            enforceDot,
        );
        if (states.length === 0) return false;
    }

    return false;
}

/** Epsilon-closes a set of states at path index `index`. */
function addClosure(
    seeds: readonly number[],
    instructions: readonly GlobInstructionType[],
    path: string,
    index: number,
    options: GlobMatchOptionsType,
    enforceDot: boolean,
): number[] {
    const seen = new Set<number>();
    const stack = [...seeds];
    const result: number[] = [];
    while (stack.length > 0) {
        const state = stack.pop() as number;
        if (seen.has(state)) continue;
        seen.add(state);
        const instruction = instructions[state];
        if (instruction === undefined) continue;
        if (instruction.op === "split") {
            stack.push(instruction.left, instruction.right);
            continue;
        }
        if (instruction.op === "jump") {
            stack.push(instruction.next);
            continue;
        }
        const hiddenStart =
            enforceDot &&
            path.charAt(index) === "." &&
            isSegmentStart(path, index);
        if (instruction.op === "star") {
            if (!hiddenStart) stack.push(instruction.next);
            result.push(state);
            continue;
        }
        if (instruction.op === "globstar") {
            if (canGlobstarEnd(instruction.slash, path, index)) {
                stack.push(instruction.next);
            }
            result.push(state);
            continue;
        }

        result.push(state);
    }

    return result;
}

/** Whether `instruction` consumes `character` at `index`. */
function consumes(
    instruction: GlobInstructionType,
    character: string,
    path: string,
    index: number,
    options: GlobMatchOptionsType,
): boolean {
    if (instruction.op === "literal") {
        return charactersEqual(
            instruction.value,
            character,
            options.ignoreCase,
        );
    }
    if (instruction.op === "slash") return character === "/";
    if (instruction.op === "question") {
        return canStarConsume(character, path, index, options);
    }
    if (instruction.op === "characterClass") {
        if (character === "/") return false;
        const matched = classContains(
            instruction.ranges,
            character,
            options.ignoreCase,
        );
        return instruction.negated ? !matched : matched;
    }

    return false;
}

/** `*` and `?` never match `/`, and without `dot` they skip a leading `.`. */
function canStarConsume(
    character: string,
    path: string,
    index: number,
    options: GlobMatchOptionsType,
): boolean {
    if (character === "/") return false;
    if (!options.dot && character === "." && isSegmentStart(path, index)) {
        return false;
    }

    return true;
}

/** Whether a globstar may stop at `index`, only on a whole-segment boundary. */
function canGlobstarEnd(slash: boolean, path: string, index: number): boolean {
    if (slash) {
        return index === 0 || (index > 0 && path.charAt(index - 1) === "/");
    }

    return (
        index === 0 || index === path.length || path.charAt(index - 1) === "/"
    );
}

/** Globstar may cross `/` but still honours the leading-dot rule. */
function canGlobstarConsume(
    character: string,
    path: string,
    index: number,
    options: GlobMatchOptionsType,
): boolean {
    if (!options.dot && character === "." && isSegmentStart(path, index)) {
        return false;
    }

    return true;
}

/** Whether the empty path matches `node`. Empty brace alternatives do not. */
function canMatchEmptyPath(node: GlobNodeType): boolean {
    if (node.kind === "empty") return true;
    if (node.kind === "emptyAlt") return false;
    if (node.kind === "globstar" || node.kind === "globstarSlash") {
        return true;
    }
    if (node.kind === "concat") {
        return node.parts.every((part) => canMatchEmptyPath(part));
    }
    if (node.kind === "alternate") {
        return node.options.some((option) => canMatchEmptyPath(option));
    }

    return false;
}

/** Whether `node` can start a segment with a literal or class `.`. */
function nodeStartsWithDot(node: GlobNodeType): boolean {
    if (node.kind === "literal") return node.value === ".";
    if (node.kind === "characterClass") {
        const matched = classContains(node.ranges, ".", false);
        return node.negated ? !matched : matched;
    }
    if (node.kind === "concat") {
        const first = node.parts[0];
        return first !== undefined && nodeStartsWithDot(first);
    }
    if (node.kind === "alternate") {
        return node.options.some((option) => nodeStartsWithDot(option));
    }

    return false;
}

/** Whether `instruction` may start a path segment that begins with `.`. */
function startsHiddenSegment(
    instruction: GlobInstructionType,
    options: GlobMatchOptionsType,
): boolean {
    if (instruction.op === "literal") {
        return charactersEqual(instruction.value, ".", options.ignoreCase);
    }
    if (instruction.op === "characterClass") {
        const matched = classContains(instruction.ranges, ".", false);
        return instruction.negated ? !matched : matched;
    }

    return false;
}

/** Whether `index` is the first character of a path segment. */
function isSegmentStart(path: string, index: number): boolean {
    return index === 0 || path.charAt(index - 1) === "/";
}

/** Case-sensitive or ASCII-folded equality. */
function charactersEqual(
    left: string,
    right: string,
    ignoreCase: boolean,
): boolean {
    if (left === right) return true;
    if (!ignoreCase) return false;

    return left.toLowerCase() === right.toLowerCase();
}

/** Whether `character` sits in one of `ranges`. */
function classContains(
    ranges: readonly (readonly [string, string])[],
    character: string,
    ignoreCase: boolean,
): boolean {
    const candidates = ignoreCase
        ? [character, character.toLowerCase(), character.toUpperCase()]
        : [character];
    for (const candidate of candidates) {
        for (const [start, end] of ranges) {
            if (candidate >= start && candidate <= end) return true;
            if (
                ignoreCase &&
                candidate >= start.toLowerCase() &&
                candidate <= end.toLowerCase()
            ) {
                return true;
            }
        }
    }

    return false;
}

/** Regular-expression source for `node`. */
function compileNode(
    node: GlobNodeType,
    options: GlobMatchOptionsType,
    atSegmentStart: boolean,
): string {
    if (node.kind === "empty" || node.kind === "emptyAlt") return "";
    if (node.kind === "literal") {
        return escapeRegExpCharacter(node.value);
    }
    if (node.kind === "slash") return "\\/";
    if (node.kind === "question") {
        return starClass(options, atSegmentStart, false);
    }
    if (node.kind === "star") {
        if (!options.dot && atSegmentStart) return "(?:[^/.][^/]*)?";
        return "[^/]*";
    }
    if (node.kind === "starSegment") {
        if (!options.dot && atSegmentStart) return "[^/.][^/]*";
        return "[^/]+";
    }
    if (node.kind === "globstar") {
        return globstarSource(options, false);
    }
    if (node.kind === "globstarSlash") {
        return globstarSource(options, true);
    }
    if (node.kind === "characterClass") {
        return compileClass(node);
    }
    if (node.kind === "alternate") {
        return `(?:${node.options
            .map((option) => compileNode(option, options, atSegmentStart))
            .join("|")})`;
    }

    let source = "";
    let segmentStart = atSegmentStart;
    for (const part of node.parts) {
        if (
            segmentStart &&
            !options.dot &&
            !nodeStartsWithDot(part) &&
            part.kind !== "globstar" &&
            part.kind !== "globstarSlash" &&
            part.kind !== "starSegment"
        ) {
            source += "(?!\\.)";
        }
        source += compileNode(part, options, segmentStart);
        segmentStart = part.kind === "slash" || part.kind === "globstarSlash";
    }

    return source;
}

/** Character class used by `*` and `?`. */
function starClass(
    options: GlobMatchOptionsType,
    atSegmentStart: boolean,
    _repeat: boolean,
): string {
    if (!options.dot && atSegmentStart) return "[^/.]";
    return "[^/]";
}

/** Source for a globstar, with or without a following slash. */
function globstarSource(
    options: GlobMatchOptionsType,
    withSlash: boolean,
): string {
    const segment = options.dot ? "[^/]*" : "(?:[^/.][^/]*)?";
    const body = options.dot
        ? "[\\s\\S]*"
        : `(?:\\/)?(?:${segment}(?:\\/${segment})*)?\\/?`;
    if (!withSlash) return body;

    return `(?:${body}\\/)?`;
}

/** Source for a character class. */
function compileClass(
    node: Extract<GlobNodeType, { kind: "characterClass" }>,
): string {
    let body = "";
    for (const [start, end] of node.ranges) {
        if (start === end) body += escapeClassCharacter(start);
        else
            body += `${escapeClassCharacter(start)}-${escapeClassCharacter(end)}`;
    }

    if (node.negated) return `(?!\\/)[^${body}]`;
    return `(?!\\/)[${body}]`;
}

/** Escapes a literal for a regular expression. */
function escapeRegExpCharacter(character: string): string {
    if (/[\\^$.*+?()[\]{}|/]/u.test(character)) return `\\${character}`;
    return character;
}

/** Escapes a character class member. */
function escapeClassCharacter(character: string): string {
    if (/[\\\]^-]/u.test(character)) return `\\${character}`;
    return character;
}
