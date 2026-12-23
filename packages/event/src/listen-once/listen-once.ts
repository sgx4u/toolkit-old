import type { ListenOnceArgumentsType } from "./listen-once.type.js";

/**
 * Resolves with the next event of a type that an `EventTarget` sends.
 *
 * It listens from the moment of the call, so an event sent before is missed.
 * The listener is removed when the event comes or the signal aborts. Without a
 * signal, an event that never comes leaves the promise pending.
 *
 * @throws As a rejection, the reason of `signal`.
 * @example
 * const target = new EventTarget();
 * const opened = listenOnce({ target, name: "open" });
 * target.dispatchEvent(new Event("open"));
 * (await opened).type; // "open"
 * @see {@link iterateEvents} Every event, not only the next.
 * @see {@link createEventEmitter} Typed events, with `waitFor`.
 */
export function listenOnce<EventType extends Event = Event>({
    target,
    name,
    signal,
}: ListenOnceArgumentsType): Promise<EventType> {
    return new Promise((resolve, reject) => {
        signal?.throwIfAborted();
        const handleEvent = (event: Event): void => {
            target.removeEventListener(name, handleEvent);
            signal?.removeEventListener("abort", handleAbort);
            resolve(event as EventType);
        };
        const handleAbort = (): void => {
            target.removeEventListener(name, handleEvent);
            reject(signal?.reason);
        };
        target.addEventListener(name, handleEvent);
        signal?.addEventListener("abort", handleAbort, { once: true });
    });
}
