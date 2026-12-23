/** Which event a listener failed on. */
export type EmitterErrorContextType = {
    /** The name of the event. */
    name: string;
    /** The payload that was emitted. */
    payload: unknown;
};

/** Options of an event emitter. */
export type CreateEventEmitterArgumentsType = {
    /**
     * Gets what a listener throws or rejects with. Without it, `emit` throws
     * after every listener ran and `emitAsync` rejects, and a rejected promise
     * under `emit` stays unhandled.
     */
    onError?: (error: unknown, context: EmitterErrorContextType) => void;
};

/** Any event of an emitter, with its payload. */
export type EmitterEventType<Events> = {
    [Name in keyof Events & string]: { name: Name; payload: Events[Name] };
}[keyof Events & string];

/** The payload argument, which may be left out when it can be `undefined`. */
export type PayloadArgumentsType<Payload> = undefined extends Payload
    ? [payload?: Payload]
    : [payload: Payload];

/** How `emitAsync` runs the listeners. */
export type EmitAsyncOptionsType = {
    /**
     * Waits for each listener before the next one starts.
     *
     * @defaultValue `false`, so all start at once
     */
    isSeries?: boolean;
};

/** A typed event emitter. */
export type EventEmitterType<Events extends object> = {
    /** Adds a listener and returns a function that removes it. */
    on: <Name extends keyof Events & string>(
        name: Name,
        listener: (payload: Events[Name]) => unknown,
    ) => () => void;
    /** As `on`, but the listener runs for one event only. */
    once: <Name extends keyof Events & string>(
        name: Name,
        listener: (payload: Events[Name]) => unknown,
    ) => () => void;
    /** Removes every registration of `listener` for `name`. */
    off: <Name extends keyof Events & string>(
        name: Name,
        listener: (payload: Events[Name]) => unknown,
    ) => void;
    /** Adds a listener for every event and returns a function that removes it. */
    onAny: (
        listener: (event: EmitterEventType<Events>) => unknown,
    ) => () => void;
    /** Calls the listeners of `name` now, without waiting for them. */
    emit: <Name extends keyof Events & string>(
        name: Name,
        ...payload: PayloadArgumentsType<Events[Name]>
    ) => void;
    /**
     * Calls the listeners of `name` and resolves when their promises have. It
     * rejects after all have finished when one failed and there is no
     * `onError`.
     */
    emitAsync: <Name extends keyof Events & string>(
        name: Name,
        ...rest: undefined extends Events[Name]
            ? [payload?: Events[Name], options?: EmitAsyncOptionsType]
            : [payload: Events[Name], options?: EmitAsyncOptionsType]
    ) => Promise<void>;
    /**
     * Resolves with the payload of the next `name` event. It rejects with the
     * reason of `signal` when that aborts, and with an `AbortError` when
     * `clear` removes it.
     */
    waitFor: <Name extends keyof Events & string>(
        name: Name,
        signal?: AbortSignal,
    ) => Promise<Events[Name]>;
    /**
     * Counts the listeners of `name`, or every listener when left out.
     * Listeners of `onAny` are only in the total.
     */
    listenerCount: (name?: keyof Events & string) => number;
    /** Removes the listeners of `name`, or every listener when left out. */
    clear: (name?: keyof Events & string) => void;
};
