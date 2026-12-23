# @sgx4u/llm-toolkit

## 1.0.0

### Major Changes

- First release: 8 functions for calling language models: convert a JSON Schema or a Standard JSON Schema to what OpenAI, Anthropic, Gemini or MCP accepts, with a list of what changed, build the provider's tool definition around it, read a plain or streamed reply of OpenAI, Anthropic or Gemini as one shape, remove the nulls a strict tool adds to arguments, and read what an error means and how long Gemini asks to wait. The package ships ESM and CommonJS with types, depends only on `@sgx4u/sse-toolkit` and needs Node 22.12 or newer.
