# @sgx4u/codemap-toolkit

## 1.0.0

### Major Changes

- First release: the `codemap` command turns a TypeScript repository into facts, asks agents for a short note on each node that needs one, checks the notes and a docs folder in CI, and draws the map as one HTML file. Its commands are `init`, `update`, `ack`, `build`, `check`, `tasks` and `docs-check`. The package also exports `runCli` and `loadConfig`, ships ESM and CommonJS with types, and needs Node 22.12 or newer.
