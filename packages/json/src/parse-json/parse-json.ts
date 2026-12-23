/**
 * Parses JSON text, and returns `undefined` instead of throwing.
 *
 * `__proto__` keys are dropped, so the result is safe to merge into another
 * object. Text that is not JSON returns `undefined`, which no JSON text parses
 * to. Nothing is repaired. A byte order mark at the start, which some editors
 * save in a file, is skipped.
 *
 * A number is read as a JavaScript number, so an integer beyond
 * `Number.MAX_SAFE_INTEGER`, such as a 64-bit id, is rounded without any sign.
 * Ask the sender to write such a value as a string.
 *
 * @example
 * parseJson('{"a": 1, "__proto__": {}}'); // { a: 1 }
 * parseJson("{a: 1}"); // undefined
 * parseJson("12345678901234567890"); // 12345678901234567000
 * @see {@link repairJson}
 * @see {@link findJsonError}
 */
export function parseJson(text: string): unknown {
    const json = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
    try {
        // A reviver slows the parse, so it is used only when the key can occur.
        return /__proto__|\\u/.test(json)
            ? JSON.parse(json, (key, value: unknown) =>
                  key === "__proto__" ? undefined : value,
              )
            : JSON.parse(json);
    } catch {
        return undefined;
    }
}
