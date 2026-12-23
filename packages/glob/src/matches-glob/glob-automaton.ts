import { isDotListed, writeClassSource } from "../utils/class-source.util.js";
import { foldCase } from "../utils/fold-case.util.js";
import {
    dotSegmentSource,
    parseGlob,
    stripDotSlash,
} from "../utils/parse-glob.util.js";
import type {
    GlobNodeType,
    GlobOptionsType,
    ParsedGlobType,
} from "../utils/parse-glob.util.js";

/** A `.` or `..` segment, tried where a segment starts. */
const dotSegmentPattern = new RegExp(dotSegmentSource, "y");

/** A piece that takes exactly one character. */
type AtomNodeType = Extract<
    GlobNodeType,
    { kind: "literal" | "slash" | "question" | "characterClass" }
>;

/** One step of the automaton. `next` and `targets` are step numbers. */
type InstructionType =
    | { op: "take"; atom: AtomNodeType; next: number; members?: RegExp }
    | { op: "notDots"; next: number }
    | { op: "split"; targets: number[] }
    | { op: "star"; next: number }
    | { op: "globstar"; isSlashed: boolean; next: number }
    | { op: "unless"; probe: number; next: number }
    | { op: "accept" };

/** Everything one run over one path reads. */
type RunType = {
    path: string;
    program: InstructionType[];
    options: GlobOptionsType;
    /** For each `unless` step, the path indexes at which it may not pass. */
    blocked: Map<number, Uint8Array>;
};

/**
 * Reports whether `path` matches `glob`, or `undefined` when the glob
 * passes a limit. A leading `!` is read but not applied.
 */
export function matchGlob(
    path: string,
    glob: string,
    options: GlobOptionsType,
): { isNegated: boolean; isMatch: boolean | undefined } {
    const parsed = parseGlob(glob);

    return {
        isNegated: parsed.isNegated,
        isMatch: matchParsed(stripDotSlash(path), parsed, options),
    };
}

/**
 * Runs a read glob over a path, one brace alternative at a time, so a `!(…)`
 * only rescans the alternative that holds it.
 */
function matchParsed(
    path: string,
    { alternatives, matchesEmpty }: ParsedGlobType,
    options: GlobOptionsType,
): boolean | undefined {
    if (alternatives === undefined) return undefined;
    if (path.length === 0) return matchesEmpty;

    return alternatives.some((nodes) => matchSequence(path, nodes, options));
}

/** Compiles one alternative and runs it over the path. */
function matchSequence(
    path: string,
    nodes: GlobNodeType[],
    options: GlobOptionsType,
): boolean {
    const program: InstructionType[] = [{ op: "accept" }];
    const start = compileSequence(program, nodes, 0, options);
    const run = { path, program, options, blocked: new Map() };
    blockNegatedGroups(run);

    return simulate(run, start);
}

/**
 * Appends the steps for `nodes` followed by the step `next`, and gives the
 * first one. Steps are built from the end, so a step's `next` exists.
 */
function compileSequence(
    program: InstructionType[],
    nodes: GlobNodeType[],
    next: number,
    options: GlobOptionsType,
): number {
    let entry = next;
    for (let index = nodes.length - 1; index >= 0; index -= 1) {
        entry = compileNode(
            program,
            nodes[index] as GlobNodeType,
            entry,
            options,
        );
    }

    return entry;
}

/**
 * Finds, for every `!(…)`, the indexes from which its options and the rest
 * of the segment match. One backward pass over the path for each.
 */
function blockNegatedGroups(run: RunType): void {
    // A group only reads groups that were compiled before it.
    run.program.forEach((instruction, step) => {
        if (instruction.op !== "unless") return;
        const { path, program } = run;
        const before = listEpsilonSources(program);
        const found = new Uint8Array(path.length + 1);
        let later: Uint8Array = new Uint8Array(program.length);
        for (let index = path.length; index >= 0; index -= 1) {
            const current = reachSegmentEnd(run, before, later, index);
            found[index] = current[instruction.probe] as number;
            later = current;
        }
        run.blocked.set(step, found);
    });
}

/** Runs the automaton forward over the whole path. */
function simulate(run: RunType, start: number): boolean {
    let steps = close(run, [start], 0);
    for (let index = 0; index < run.path.length; index += 1) {
        const taken: number[] = [];
        for (const step of steps) {
            const next = stepAfter(run, step, index);
            if (next >= 0) taken.push(next);
        }
        steps = close(run, taken, index + 1);
        if (steps.length === 0) return false;
    }

    return steps.includes(0);
}

/** Appends the steps for one node followed by `next`. */
function compileNode(
    program: InstructionType[],
    node: GlobNodeType,
    next: number,
    options: GlobOptionsType,
): number {
    if (node.kind === "group") {
        return compileGroup(program, node, next, options);
    }
    if (node.kind === "notDots") {
        return program.push({ op: "notDots", next }) - 1;
    }
    if (node.kind === "characterClass") {
        const flags = options.ignoreCase ? "i" : "";
        const members = new RegExp(writeClassSource(node), flags);

        return program.push({ op: "take", atom: node, next, members }) - 1;
    }
    if (node.kind === "star") {
        return program.push({ op: "star", next }) - 1;
    }
    if (node.kind === "starSegment") {
        const rest = program.push({ op: "star", next }) - 1;

        return (
            program.push({
                op: "take",
                atom: { kind: "question" },
                next: rest,
            }) - 1
        );
    }
    if (node.kind === "globstar" || node.kind === "globstarSlash") {
        const isSlashed = node.kind === "globstarSlash";

        return program.push({ op: "globstar", isSlashed, next }) - 1;
    }

    return program.push({ op: "take", atom: node, next }) - 1;
}

/** For each step, the steps that reach it without taking a character. */
function listEpsilonSources(program: InstructionType[]): number[][] {
    const sources: number[][] = program.map(() => []);
    program.forEach((instruction, step) => {
        if (instruction.op === "split") {
            for (const target of instruction.targets) {
                sources[target]?.push(step);
            }
        } else if (
            instruction.op === "star" ||
            instruction.op === "unless" ||
            instruction.op === "notDots"
        ) {
            sources[instruction.next]?.push(step);
        }
    });

    return sources;
}

/**
 * The steps from which the end of the current path segment can be reached
 * at the end of its pattern segment, starting at `index`.
 */
function reachSegmentEnd(
    run: RunType,
    before: number[][],
    later: Uint8Array,
    index: number,
): Uint8Array {
    const { path, program } = run;
    const reached = new Uint8Array(program.length);
    const stack: number[] = [];
    const mark = (step: number): void => {
        if (reached[step] === 1) return;
        reached[step] = 1;
        stack.push(step);
    };
    const isSegmentEnd = index === path.length || path.charAt(index) === "/";
    program.forEach((instruction, step) => {
        if (isSegmentEnd) {
            if (endsSegment(instruction)) mark(step);
            return;
        }
        const next = stepAfter(run, step, index);
        if (next >= 0 && later[next] === 1) mark(step);
    });
    while (stack.length > 0) {
        const step = stack.pop() as number;
        for (const source of before[step] as number[]) {
            if (canPass(run, source, index)) mark(source);
        }
    }

    return reached;
}

/** The steps that take a character, reachable from `seeds` at `index`. */
function close(run: RunType, seeds: number[], index: number): number[] {
    const seen = new Set<number>();
    const stack = seeds.slice();
    const result: number[] = [];
    while (stack.length > 0) {
        const step = stack.pop() as number;
        if (seen.has(step)) continue;
        seen.add(step);
        const instruction = run.program[step] as InstructionType;
        if (instruction.op === "split") {
            for (const target of instruction.targets) stack.push(target);
            continue;
        }
        if (instruction.op !== "take" && instruction.op !== "accept") {
            if (canPass(run, step, index)) stack.push(instruction.next);
        }
        if (instruction.op !== "unless") result.push(step);
    }

    return result;
}

/** The step that follows when `step` takes the character at `index`, or `-1`. */
function stepAfter(run: RunType, step: number, index: number): number {
    const instruction = run.program[step] as InstructionType;
    const character = run.path.charAt(index);
    if (instruction.op === "take") {
        const takes = atomTakes(run, instruction, index);

        return takes ? instruction.next : -1;
    }
    if (instruction.op === "star") {
        return character !== "/" && !isHidden(run, index) ? step : -1;
    }
    if (instruction.op === "globstar") {
        return isHidden(run, index) || startsDotSegment(run, index) ? -1 : step;
    }

    return -1;
}

/** Appends the steps for an extended group followed by `next`. */
function compileGroup(
    program: InstructionType[],
    node: Extract<GlobNodeType, { kind: "group" }>,
    next: number,
    options: GlobOptionsType,
): number {
    const { mark } = node;
    const compileOptions = (after: number): number[] =>
        node.options.map((nodes) =>
            compileSequence(program, nodes, after, options),
        );
    if (mark === "@" || mark === "?") {
        const targets = compileOptions(next);
        if (mark === "?") targets.push(next);

        return program.push({ op: "split", targets }) - 1;
    }
    if (mark === "!") {
        // Like picomatch: any run of characters, unless an option followed
        // by the rest of the segment matches from here.
        const targets = compileOptions(next);
        const probe = program.push({ op: "split", targets }) - 1;
        const star = program.push({ op: "star", next }) - 1;

        return program.push({ op: "unless", probe, next: star }) - 1;
    }

    const loop: InstructionType = { op: "split", targets: [] };
    const loopStep = program.push(loop) - 1;
    const bodies = compileOptions(loopStep);
    loop.targets = [...bodies, next];

    return mark === "*"
        ? loopStep
        : program.push({ op: "split", targets: bodies }) - 1;
}

/** Whether a step is where a pattern segment ends. */
function endsSegment(instruction: InstructionType): boolean {
    return (
        instruction.op === "accept" ||
        instruction.op === "globstar" ||
        (instruction.op === "take" && instruction.atom.kind === "slash")
    );
}

/** Whether a step may be left at `index` without taking a character. */
function canPass(run: RunType, step: number, index: number): boolean {
    const instruction = run.program[step] as InstructionType;
    if (instruction.op === "star") return !isHidden(run, index);
    if (instruction.op === "notDots") return !startsDotSegment(run, index);
    if (instruction.op === "unless") {
        return run.blocked.get(step)?.[index] !== 1;
    }
    if (instruction.op === "globstar") {
        const isAfterSlash = index === 0 || run.path.charAt(index - 1) === "/";
        if (instruction.isSlashed) return isAfterSlash;

        return isAfterSlash || index === run.path.length;
    }

    return instruction.op === "split";
}

/** Whether a one-character step takes the character at `index`. */
function atomTakes(
    run: RunType,
    { atom, members }: Extract<InstructionType, { op: "take" }>,
    index: number,
): boolean {
    const character = run.path.charAt(index);
    if (atom.kind === "slash") return character === "/";
    if (atom.kind === "question") {
        return character !== "/" && !isHidden(run, index);
    }
    // A hidden name starts only where the pattern writes the dot itself.
    if (atom.kind === "literal") {
        return (
            atom.value === character ||
            (run.options.ignoreCase &&
                foldCase(atom.value) === foldCase(character))
        );
    }
    if (isHidden(run, index) && !isDotListed(atom)) return false;

    return members?.test(character) === true;
}

/** Whether `index` starts a hidden name that wildcards must leave alone. */
function isHidden(run: RunType, index: number): boolean {
    return (
        !run.options.dot &&
        run.path.charAt(index) === "." &&
        (index === 0 || run.path.charAt(index - 1) === "/")
    );
}

/** Whether a `.` or `..` segment starts at `index`. */
function startsDotSegment({ path }: RunType, index: number): boolean {
    if (index > 0 && path.charAt(index - 1) !== "/") return false;
    dotSegmentPattern.lastIndex = index;

    return dotSegmentPattern.test(path);
}
