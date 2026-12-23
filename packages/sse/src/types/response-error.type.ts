/** The error for a response that is not an event stream. */
export type ServerSentEventResponseErrorType = Error & {
    /** Always `"ServerSentEventResponseError"`. */
    name: "ServerSentEventResponseError";
    /** The HTTP status of the response. */
    status: number;
    /** The response. Its body is unread, so you can read the server's message. */
    response: Response;
};
