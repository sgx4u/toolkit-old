import { readLlmValue } from "../utils/llm-value.util.js";

/**
 * Returns strict, compact JSON text for what a model wrote.
 *
 * It takes the value out of prose or a code fence and repairs the ordinary
 * mistakes: single or smart quotes, quotes inside a text that are not escaped,
 * unquoted keys, missing and trailing commas, comments, `True`, `False`,
 * `None`, `NaN`, `Infinity`, `undefined` and missing closers.
 * `__proto__` keys are dropped. Text that holds no readable value returns
 * `undefined`.
 *
 * @example
 * repairJson("{name: 'Ada', tags: ['x',],}"); // '{"name":"Ada","tags":["x"]}'
 * repairJson("[True, None"); // "[true,null]"
 * repairJson("hello world"); // undefined
 * @see {@link parseLlmJson}
 */
export function repairJson(text: string): string | undefined {
    const read = readLlmValue(text);

    return read && JSON.stringify(read.value);
}
