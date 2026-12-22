/**
 * Parses JSON text, and returns `undefined` instead of throwing.
 *
 * `__proto__` keys are dropped, so the result is safe to merge into another
 * object. Text that is not JSON returns `undefined`, which no JSON text parses
 * to. Nothing is repaired.
 *
 * @example
 * parseJson('{"a": 1, "__proto__": {}}'); // { a: 1 }
 * parseJson("{a: 1}"); // undefined
 * @see {@link repairJson}
 */
export function parseJson(text: string): unknown {
    try {
        // A reviver slows the parse, so it is used only when the key can occur.
        return /__proto__|\\u/.test(text)
            ? JSON.parse(text, (key, value: unknown) =>
                  key === "__proto__" ? undefined : value,
              )
            : JSON.parse(text);
    } catch {
        return undefined;
    }
}
