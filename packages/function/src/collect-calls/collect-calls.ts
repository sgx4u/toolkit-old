import { assertWait, toTimerDelay } from "../utils/wait.util.js";
import type {
    CollectCallsArgumentsType,
    CollectorType,
} from "./collect-calls.type.js";

/**
 * Returns a function that collects the items of many calls and hands them to
 * `run` as one list.
 *
 * Use it to send analytics events or log lines in groups, or to turn a burst of
 * messages into one update. A group runs `wait` milliseconds after its first
 * item, or at once when it has `maximumSize` items. `run` is never called with
 * an empty list, and every run gets a list of its own.
 *
 * `flush` sends what waits, as when a page is hidden, and `cancel` drops it. A
 * throw of `run` comes out of the call that filled the group, of `flush`, or of
 * the timer. Only `flush` hands a promise of `run` back. Nothing handles it in
 * a run made by the timer or by a full group, so handle a rejection inside
 * `run`. A `wait` over 2147483647 milliseconds, about 24.8 days, is cut to
 * that, and so is `Infinity`.
 *
 * `createBatcher` of `@sgx4u/async-toolkit` is for calls that each need their
 * own answer back.
 *
 * @throws {@link RangeError} When `wait` is not a number of at least 0, or `maximumSize` is not a positive integer or `Infinity`.
 * @example
 * const track = collectCalls({
 *     run: (events: string[]) => events.join(),
 *     wait: 1000,
 * });
 * track("open");
 * track("click");
 * track.size // 2
 * track.flush() // "open,click"
 * @see {@link debounce} Keeps the newest call only.
 */
export function collectCalls<Item, Result>({
    run,
    wait,
    maximumSize = Number.POSITIVE_INFINITY,
}: CollectCallsArgumentsType<Item, Result>): CollectorType<Item, Result> {
    assertWait({ functionName: "collectCalls", name: "wait", value: wait });
    if (
        maximumSize !== Number.POSITIVE_INFINITY &&
        !(Number.isInteger(maximumSize) && maximumSize >= 1)
    ) {
        throw new RangeError(
            `collectCalls: maximumSize must be a positive integer or Infinity, received ${maximumSize}`,
        );
    }

    let items: Item[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;

    /** Ends the group that collects, and gives its items. */
    function takeItems(): Item[] {
        clearTimeout(timer);
        timer = undefined;
        const taken = items;
        items = [];

        return taken;
    }

    /** Runs the group that collects, unless it is empty. */
    function flush(): Result | undefined {
        const taken = takeItems();

        return taken.length === 0 ? undefined : run(taken);
    }

    /** Adds one item, and runs the group when it is full. */
    function collect(item: Item): void {
        items.push(item);
        if (items.length >= maximumSize) flush();
        else timer ??= setTimeout(flush, toTimerDelay(wait));
    }

    const collector = Object.assign(collect, {
        cancel: (): void => {
            takeItems();
        },
        flush,
    });
    // `Object.assign` would copy the value of a getter, not the getter.
    Object.defineProperty(collector, "size", { get: () => items.length });

    return collector as CollectorType<Item, Result>;
}
