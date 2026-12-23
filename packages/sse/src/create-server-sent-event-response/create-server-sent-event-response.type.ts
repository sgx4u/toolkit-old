import type { AsyncItemsType } from "@sgx4u/async-toolkit";
import type { ServerSentEventInputType } from "../types/server-sent-event.type.js";

/** Arguments for {@link createServerSentEventResponse}. */
export type CreateServerSentEventResponseArgumentsType = {
    /** The events to send, as an iterable, an async iterable or a stream. */
    events: AsyncItemsType<ServerSentEventInputType>;
    /**
     * Milliseconds without an event after which a comment line is sent, so
     * that proxies and clients keep the connection open. A number above 0, or
     * `Infinity` to send none.
     *
     * @defaultValue 15000
     */
    heartbeatInterval?: number;
    /**
     * Ends the response and closes `events`. Give it the request's signal.
     */
    signal?: AbortSignal;
    /** Further response headers. One of the same name replaces the default. */
    headers?: RequestInit["headers"];
};
