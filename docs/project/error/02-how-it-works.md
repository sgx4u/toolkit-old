<div align="center">
<h1 align="center">⚙️ How @sgx4u/error-toolkit Works ⚙️</h1>

<h3 align="center">Thrown values, results, JSON and your own classes, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Thrown values](#thrown)
- [Results](#results)
- [Errors as JSON](#json)
- [Secrets](#secrets)
- [Your own classes](#classes)

<br />

<h2 id="thrown">🧲 Thrown values</h2>

`toError` keeps an `Error` as it is and wraps anything else, keeping an object as the `cause`. `getErrorMessage` also reads the error bodies APIs send: `message`, `error`, the `detail` and `title` of problem details, and the first of a GraphQL `errors` list.

```ts
import { findCause, getErrorMessage } from "@sgx4u/error-toolkit";

getErrorMessage({ error: "Bad token" });
// "Bad token"

const error = new Error("Query failed", { cause: new TypeError("bad id") });
findCause({ error, match: TypeError })?.message;
// "bad id"
```

<br />

<h2 id="results">🎯 Results</h2>

`attempt` catches everything unless you name the classes. Naming them lets a bug, such as a typo's `TypeError`, surface instead of becoming a quiet failure.

```ts
import { attempt } from "@sgx4u/error-toolkit";

const result = attempt({
    run: () => JSON.parse("{"),
    errorClasses: [SyntaxError],
});

if (!result.ok) result.error.name;
// "SyntaxError"
```

A function that returns a promise needs `attemptAsync`. A result is a plain object, but a failure that holds an `Error` does not survive JSON: `JSON.stringify` writes the error as `{}`. Send `serializeError(result.error)` instead.

<br />

<h2 id="json">📤 Errors as JSON</h2>

```ts
import { deserializeError, serializeError } from "@sgx4u/error-toolkit";

const data = serializeError(
    new TypeError("Bad id", { cause: new Error("empty") }),
);
// { name: "TypeError", message: "Bad id",
//   cause: { name: "Error", message: "empty" } }

deserializeError(data) instanceof TypeError;
// true
```

The data holds no stack unless `includeStack` is set, also not a trace that any object carries under `stack`, `stackTrace` or `componentStack`. A cycle is written as `"[Circular]"`, and what is deeper than `maxDepth` (10) as `"[Truncated]"`. `formatError` writes the same chain as lines of text for a log.

<br />

<h2 id="secrets">🔒 Secrets</h2>

A property is left out when its key has `password`, `passwd`, `passphrase`, `passcode`, `secret`, `authorization`, `cookie`, `credential`, `privateKey` or `connectionString` in it, ends in `token`, `jwt`, `apiKey`, `apiKeys`, `accessKey`, `sessionId` or `pwd`, or is `auth`. Case, `-` and `_` do not matter.

Only keys are looked at. A message, a stack or a text value is written as it is, and an HTTP client error can carry a whole request, headers included, as text. Pass such text through `redactSecrets` of the [redact](../redact/README.md) package.

<br />

<h2 id="classes">🏷️ Your own classes</h2>

```ts
import { createErrorClass } from "@sgx4u/error-toolkit";

const NotFoundError = createErrorClass<{ id: string }>({
    name: "NotFoundError",
    code: "NOT_FOUND",
});

const error = new NotFoundError("No such user", { details: { id: "7" } });
NotFoundError.is(error);
// true
```

`is` looks at the name and the code, not at `instanceof`, so it also knows an error rebuilt by `deserializeError`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
