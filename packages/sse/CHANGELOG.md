# @sgx4u/sse-toolkit

## 1.0.0

### Major Changes

- First release: 8 functions and the response headers for server-sent events: parsing text, pieces and responses, writing events, serving them as a `Response` with keep-alives, a channel that replays what a client missed, and a `fetch` client that reconnects. The package ships ESM and CommonJS with types and needs Node 22.12 or newer.
