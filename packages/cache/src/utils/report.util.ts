/**
 * Tells a caller about a failure that does not reach them as a rejection. An
 * error the callback throws is dropped, so reporting cannot break the call.
 */
export function report<Event>(
    onError: ((event: Event) => void) | undefined,
    event: Event,
): void {
    try {
        onError?.(event);
    } catch {
        // The failure being reported must stay harmless.
    }
}
