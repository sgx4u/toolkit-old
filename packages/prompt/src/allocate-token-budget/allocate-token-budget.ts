import type {
    AllocateTokenBudgetArgumentsType,
    TokenBudgetSectionType,
} from "./allocate-token-budget.type.js";

/**
 * Shares a token budget between the sections of a prompt by priority.
 *
 * Sections are served from the highest `priority` down, and in the order of
 * `Object.keys` when equal: names that are whole numbers first, then the
 * others as written. Each gets what it asks for, up to its `maxTokens`
 * and what is left, so the lowest priority is cut first. A section left with
 * less than its `minTokens` is dropped with `0`, and its share stays for the
 * sections after it. Cut each section to its share with the truncate
 * functions of the chunk toolkit.
 *
 * @returns The tokens of each section, under its name.
 * @throws {@link RangeError} When a count is not a non-negative integer, a `priority` is not a finite number, or a `minTokens` is above its `maxTokens`.
 * @example
 * allocateTokenBudget({
 *     maxTokens: 1000,
 *     sections: {
 *         system: { tokens: 200, priority: 2 },
 *         history: { tokens: 5000 },
 *         documents: { tokens: 300, priority: 1 },
 *     },
 * })
 * // { system: 200, history: 500, documents: 300 }
 * @see {@link countMessageTokens} Counts what a message list uses.
 */
export function allocateTokenBudget<Name extends string>({
    maxTokens,
    sections,
}: AllocateTokenBudgetArgumentsType<Name>): Record<Name, number> {
    assertCount("maxTokens", maxTokens);
    const entries = Object.entries<TokenBudgetSectionType>(sections);
    for (const [name, section] of entries) assertSection(name, section);
    const shares = new Map(entries.map(([name]) => [name, 0]));
    let left = maxTokens;
    for (const [name, section] of [...entries].sort(
        ([, first], [, second]) =>
            (second.priority ?? 0) - (first.priority ?? 0),
    )) {
        const wanted = Math.min(section.tokens, section.maxTokens ?? Infinity);
        const share = Math.min(wanted, left);
        if (share < Math.min(section.minTokens ?? 0, wanted)) continue;
        shares.set(name, share);
        left -= share;
    }

    return Object.fromEntries(shares) as Record<Name, number>;
}

/** Throws for a section that would give a wrong share. */
function assertSection(name: string, section: TokenBudgetSectionType): void {
    const { tokens, priority = 0, minTokens = 0 } = section;
    const { maxTokens = minTokens } = section;
    assertCount(`sections.${name}.tokens`, tokens);
    assertCount(`sections.${name}.minTokens`, minTokens);
    assertCount(`sections.${name}.maxTokens`, maxTokens);
    if (minTokens > maxTokens) {
        throw new RangeError(
            `allocateTokenBudget: sections.${name}.minTokens must be at most maxTokens, received ${minTokens}`,
        );
    }
    if (!Number.isFinite(priority)) {
        throw new RangeError(
            `allocateTokenBudget: sections.${name}.priority must be a finite number, received ${priority}`,
        );
    }
}

/** Throws for a value that is not a non-negative integer. */
function assertCount(argument: string, value: number): void {
    if (!(Number.isInteger(value) && value >= 0)) {
        throw new RangeError(
            `allocateTokenBudget: ${argument} must be a non-negative integer, received ${value}`,
        );
    }
}
