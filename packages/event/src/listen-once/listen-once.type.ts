/** Which event to wait for. */
export type ListenOnceArgumentsType = {
    /** What sends the event, such as an element or a `WebSocket`. */
    target: EventTarget;
    /** The type of the event, such as `"open"` or `"load"`. */
    name: string;
    /** Ends the wait: the promise rejects with its reason. */
    signal?: AbortSignal;
};
