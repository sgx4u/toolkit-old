<div align="center">
<h1 align="center">📝 Glossary 📝</h1>

<h3 align="center">The words this project uses, and exactly what each one means.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/WORDS-0891b2?style=for-the-badge&labelColor=353535" alt="Words" />
    <img src="https://img.shields.io/badge/MEANINGS-db2777?style=for-the-badge&labelColor=353535" alt="Meanings" />
</p>
</div>

<br />

> [!NOTE]
> **How to use this file:** list every word with a precise meaning, alphabetically within each group, in one or two sentences. Use the words exactly as written. When a task introduces a word, it adds it here in the same pull request.

<br />

<h2 id="array-words">📦 Array words</h2>

- **Jaccard similarity** — the size of the intersection of two sets divided by the size of their union, from `0` (nothing shared) to `1` (the same set). See [array](./brain/modules/array/README.md).
- **Join** — pairing items of two arrays that share a key, as a SQL join does. See [array](./brain/modules/array/README.md).
- **Order key** — a string that sorts by code unit between two neighbouring keys, so a row can move without rewriting the other keys. See [array](./brain/modules/array/README.md).
- **Topological order** — an order of items in which each item comes after the items it depends on, except inside a cycle.
- **Upsert** — replacing an item that shares a key, or appending the item when no key matches.

<br />

<h2 id="astronomy-words">🌙 Astronomy words</h2>

- **Altitude and azimuth** — where the sun is in the sky: its angle above the horizon, and its compass direction clockwise from north. See [astronomy](./brain/modules/astronomy/README.md).
- **Civil twilight** — the time before sunrise and after sunset when the sun is less than 6° below the horizon and it is still light enough to see. See [astronomy](./brain/modules/astronomy/README.md).
- **Principal phase** — one of the four phases a calendar marks: new moon, first quarter, full moon and last quarter.

<br />

<h2 id="async-words">⏱️ Async words</h2>

- **Abort signal** — the platform's `AbortSignal`: a call that gets one stops when it aborts. See [async](./brain/modules/async/README.md).
- **Backoff** — waiting longer after each failed attempt. See [async](./brain/modules/async/README.md).
- **Jitter** — a random spread of a wait, so that many callers do not all try again at once.
- **Limiter** — a queue that caps how many tasks run at once, or how many start in an interval.
- **Mutex** — a lock that one piece of work can hold at a time; a **semaphore** has room for several. See [async](./brain/modules/async/README.md).
- **Polling** — asking again and again until the answer is the one you wait for. See [async](./brain/modules/async/README.md).

<br />

<h2 id="cache-words">🗃️ Cache words</h2>

- **Eviction** — a value leaving a cache: it expired, made room, was replaced or was deleted. See [cache](./brain/modules/cache/README.md).
- **Least recently used** — the entry that was read or written longest ago, the first to go when a cache is full.
- **Time to live** — how long a cached value may be used.
- **Stale value** — a cached value that is past its fresh time and may still be shown while a fresh one loads.
- **In-flight call** — a call that has started and not settled yet, which later callers can share.

<br />

<h2 id="chunk-words">✂️ Chunk words</h2>

- **Batch** — a group of items that fit a token limit, and optionally an item-count limit, for one model request. See [chunk](./brain/modules/chunk/README.md).
- **Chunk** — one piece of a text that fits a token limit, with its `start` and `end` offsets in the input. See [chunk](./brain/modules/chunk/README.md).
- **Cue** — one timed subtitle in SRT or WebVTT, with a start time, an end time and the spoken text.
- **Heading path** — the titles of the headings a chunk of Markdown starts under, outermost first.
- **Maximal marginal relevance** — picking items that are close to a query and unlike the items already picked. See [chunk](./brain/modules/chunk/README.md).
- **Overlap** — the end of one chunk repeated at the start of the next, at most `overlapTokens` tokens.
- **Token budget** — a `maxTokens` limit that a chosen set of passages, a chat history or a JSON text must stay within.

<br />

<h2 id="codemap-words">🗺️ Codemap words</h2>

- **Facts** — what `codemap` reads from the source: files, functions, types and the calls between them. They are generated and never edited. See [codemap](./brain/modules/codemap/README.md).
- **Note** — a short text an agent or a person writes for one node of the map. `codemap check` reports one that is missing, stale or orphaned.

<br />

<h2 id="color-words">🎨 Color words</h2>

- **CIEDE2000** — the CIE color-difference formula ΔE00. A value near 1 is a just-noticeable difference under controlled viewing. See [color](./brain/modules/color/README.md).
- **Chroma** — how colorful a color is, apart from its lightness. A gray has none. See [color](./brain/modules/color/README.md).
- **Color blindness** — a color vision deficiency: protanopia, deuteranopia, tritanopia or achromatopsia.
- **Gamut** — the colors a screen or color space can show. A color outside the sRGB gamut is brought in by lowering its chroma.
- **OKLCH** — a color space of lightness, chroma and hue, in which equal steps look equal. OKLab is the same space as two color axes.

<br />

<h2 id="contrast-words">🎨 Contrast words</h2>

- **Background** — the color behind the foreground. It must be fully opaque to have a contrast ratio.
- **Contrast ratio** — the WCAG 2.2 number from 1 to 21 that says how far apart two colors are in luminance. See [contrast](./brain/modules/contrast/README.md).
- **Foreground** — the color drawn on top, such as the text. One that is partly see-through is first blended over the background.
- **Level** — a WCAG 2.2 conformance level: `AA` is the minimum contrast and `AAA` the enhanced one.
- **Relative luminance** — how bright a color is by the WCAG 2.2 formula, from 0 for black to 1 for white.
- **Threshold** — the lowest contrast ratio that meets a level for a usage, such as 4.5 for `AA` normal text.
- **Usage** — what the two colors are used for: `normal-text`, `large-text` (at least 18pt, or at least 14pt and bold) or `non-text`.

<br />

<h2 id="crypto-words">🔐 Crypto words</h2>

- **Constant-time comparison** — a comparison whose time does not show where two secrets differ. See [crypto](./brain/modules/crypto/README.md).
- **HMAC** — a signature made with a shared secret (RFC 2104). Whoever has the secret can make it and check it.
- **Nonce** — a number used once. Each encryption here draws a random 96-bit one.
- **One-time code** — a short code from a shared secret and a counter (HOTP) or the time (TOTP), as an authenticator app shows.
- **PBKDF2** — a slow function that turns a password and a salt into a hash, repeated for a set number of iterations.

<br />

<h2 id="data-format-words">🗂️ Data format words</h2>

- **Logfmt** — one line of `key=value` fields, with quoted values and bare keys. `parseLogfmt` reads a line and `formatLogfmt` writes one. See [data-format](./brain/modules/data-format/README.md).
- **Cue** — one timed piece of subtitle text in an SRT or WebVTT file, with a start and an end in milliseconds. `parseSubtitles` reads cues and `formatSubtitles` writes them.

<br />

<h2 id="date-time-words">📅 Date-time words</h2>

- **Business day** — a calendar day whose ISO weekday is a working day and that is not a holiday. The default working week is Monday through Friday. See [date-time](./brain/modules/date-time/README.md).
- **Disambiguation** — how a skipped or repeated wall time becomes an instant: `"compatible"`, `"earlier"`, `"later"` or `"reject"`.
- **Half-open interval** — a range of instants `[start, end)`: the start is included and the end is not. An interval whose start equals its end is empty.
- **Lane** — a row of a calendar day view. Overlapping intervals never share a lane.
- **iCalendar** — the RFC 5545 text format of a `.ics` file that calendar apps import, with events, time zones and recurrence rules.
- **Instant** — a point on the timeline, stored as a `Date` or as a number of milliseconds.
- **Observed date** — the substitute day when a holiday falls on a weekend or another closed day.
- **Recurrence rule** — an RFC 5545 rule that names a start and how often an event repeats, with optional extra and excluded dates.
- **Wall time** — the clock reading in a time zone, such as 09:00 in `Asia/Kolkata`, which may be skipped or repeated at a clock change.

<br />

<h2 id="diff-words">🔀 Diff words</h2>

- **Text diff** — the equal, inserted and deleted parts that turn one text into another. Joining the equal and deleted parts gives the first text; joining the equal and inserted parts gives the second. See [diff](./brain/modules/diff/README.md).
- **Unified diff** — the `diff -u` text that turns one file into another, with `---` and `+++` names and `@@` hunks. `formatUnifiedDiff` writes this text.

<br />

<h2 id="email-words">📧 Email words</h2>

- **Disposable email** — an address whose domain is a throwaway mail service, including a subdomain of a listed domain. See [email](./brain/modules/email/README.md).
- **Mailbox form** — one form for all spellings of an email address that reach the same mailbox, such as `janedoe@gmail.com` for `Jane.Doe+news@gmail.com`.
- **Role email** — an address whose local part names a role or a shared mailbox rather than a person, such as `admin` or `noreply`.

<br />

<h2 id="embedding-words">🧭 Embedding words</h2>

- **Binary vector** — a vector stored as one bit for each number, `1` for a number above 0. `toBinaryVector` writes it.
- **Embedding** — the list of numbers a model gives for a text, so that texts with a like meaning get like lists. Also called an embedding vector. See [embedding](./brain/modules/embedding/README.md).
- **Quantization** — storing each number of a vector with fewer bits, such as an 8-bit integer. `quantizeVector` does this.
- **Zero vector** — a vector whose numbers are all 0. It has no direction, so the embedding package gives it a cosine similarity of `0` with everything.

<br />

<h2 id="emoji-words">😀 Emoji words</h2>

- **Shortcode** — a name between colons, such as `:smile:`, that chat apps and GitHub show as an emoji. See [emoji](./brain/modules/emoji/README.md).
- **Skin tone** — one of five modifiers, light to dark, that changes the color of the people in an emoji. See [emoji](./brain/modules/emoji/README.md).

<br />

<h2 id="encoding-words">🔐 Encoding words</h2>

- **Punycode** — the ASCII form of an international domain name, such as `xn--bcher-kva` for `bücher`. See [encoding](./brain/modules/encoding/README.md).

<br />

<h2 id="file-words">📎 File words</h2>

- **Accept list** — the text of the `accept` attribute of a file input, such as `image/*,.pdf`. `matchesFileAccept` judges a file by it. See [file](./brain/modules/file/README.md).
- **EXIF orientation** — a number from 1 to 8 in a picture that says how to turn and mirror the stored pixels to show it. `getImageDimensions` returns it. See [file](./brain/modules/file/README.md).
- **File signature** — the fixed bytes near the start of a file that name its format. `detectFileType` reads them. See [file](./brain/modules/file/README.md).

<h2 id="geo-words">🌍 Geo words</h2>

- **Antimeridian** — the meridian of 180 degrees, opposite Greenwich, where the longitude jumps from 180 to -180.
- **Bearing** — a direction in degrees clockwise from north.
- **Bounding box** — the area between two latitudes and two longitudes. `west` greater than `east` means it crosses the antimeridian. See [geo](./brain/modules/geo/README.md).
- **Geohash** — a short text that names a cell of the earth; a longer one names a smaller cell.
- **GeoJSON** — the JSON format of places and areas (RFC 7946), which writes longitude first.
- **Great circle** — the shortest line between two places on a sphere.
- **Polyline** — the compact text form of a path that Google Maps defines.
- **Tile** — a square of a Web Mercator map, named by its zoom level, column and row.

<h2 id="function-words">🎛️ Function words</h2>

- **Debounce** — to run only after the calls stop for a while. See [function](./brain/modules/function/README.md).
- **Memoize** — to keep what a function returned and give it again for the same input, without a second run. See [function](./brain/modules/function/README.md).
- **Throttle** — to run at most once in each stretch of time, however often the calls come. See [function](./brain/modules/function/README.md).

<h2 id="error-words">🚨 Error words</h2>

- **Cause chain** — an error, its `cause`, the cause of that one, and so on. See [error](./brain/modules/error/README.md).
- **Result** — a plain object that says whether a call worked: `{ ok: true, value }` or `{ ok: false, error }`. See [error](./brain/modules/error/README.md).
- **Serialized error** — an error written as JSON-safe data: its name, message, code, causes and properties. See [error](./brain/modules/error/README.md).

<h2 id="event-words">📣 Event words</h2>

- **Emitter** — an object that calls the listeners of a named event when `emit` is called. `createEventEmitter` makes one. See [event](./brain/modules/event/README.md).
- **Observable value** — a value that calls its listeners when it changes. See [event](./brain/modules/event/README.md).
- **State machine** — a fixed set of states and the events that move from one to another. `createStateMachine` makes a flat one, without states inside states. See [event](./brain/modules/event/README.md).
- **Store** — an object that holds one state object, changes it by merging fields and calls its listeners. See [event](./brain/modules/event/README.md).

<br />

<h2 id="git-words">🌿 Git words</h2>

- **Conventional commit** — a commit message whose first line is `type(scope)!: description`, with an optional body and footers, as Conventional Commits 1.0.0 defines it. `parseConventionalCommit` reads this form. See [git](./brain/modules/git/README.md).
- **Remote URL** — the address git fetches a repository from, such as `https://host/owner/name.git` or the scp form `user@host:owner/name.git`. `parseGitUrl` reads it. See [git](./brain/modules/git/README.md).

<br />

<h2 id="glob-words">✳️ Glob words</h2>

- **Glob** — a path pattern with `*`, `?`, `**`, character classes, `{a,b}` alternatives, `{1..5}` ranges and extended groups such as `!(a)`. `matchesGlob` tests a path against a glob. See [glob](./brain/modules/glob/README.md).

<br />

<h2 id="holiday-words">🎉 Holiday words</h2>

- **Holiday rule** — a function or a dated entry that gives one holiday for a year, such as the last Monday of May. A list of them describes a country. See [holiday](./brain/modules/holiday/README.md).
- **Nationwide holiday** — a public holiday of the whole country. The holiday package lists only these.

<br />

<h2 id="html-words">📰 HTML words</h2>

- **Allowlist** — the elements, attributes and schemes `sanitizeHtml` keeps. Everything else is removed.
- **Character reference** — a way to write a character in HTML by name or number, such as `&amp;` or `&#38;`. Also called an entity. See [html](./brain/modules/html/README.md).
- **Selector** — a short CSS pattern such as `div > a[href]` that says which elements are meant.
- **Sanitize** — to rewrite untrusted HTML so that it cannot run a script.

<br />

<h2 id="http-words">🌐 HTTP words</h2>

- **Media type** — the `type/subtype` text that says what a body is, such as `application/json`, with optional parameters. `parseContentType` reads one. See [http](./brain/modules/http/README.md).
- **Problem details** — the RFC 9457 JSON body that describes a failed request. `toProblemDetails` writes it and `parseProblemDetails` reads it. See [http](./brain/modules/http/README.md).
- **Link header** — an HTTP `Link` header of `<url>` values and parameters such as `rel`, as RFC 8288 defines it. `parseLinkHeader` reads this header. See [http](./brain/modules/http/README.md).

<br />

<h2 id="id-words">🪪 Id words</h2>

- **Check character** — the last character of a readable code, computed from the others, so that a typing mistake is seen. See [id](./brain/modules/id/README.md).
- **Epoch** — the moment a service's snowflake ids count from. See [id](./brain/modules/id/README.md).
- **Snowflake id** — a 64-bit id made of a time since an **Epoch**, a worker number and a counter. See [id](./brain/modules/id/README.md).
- **ULID** — a 26-character id that starts with its creation time and sorts by it. See [id](./brain/modules/id/README.md).

<br />

<h2 id="india-words">🇮🇳 India words</h2>

- **GSTIN** — the 15-character number of a business registered for GST. It holds a state code, a PAN, an entity number and a check character. See [india](./brain/modules/india/README.md).
- **IFSC** — the 11-character code of a bank branch: four letters for the bank, a zero and six characters for the branch.
- **PAN** — the 10-character tax number of a person or a firm. Its fourth letter says what kind of holder it is.
- **Postal circle** — the India Post area that the first two digits of a PIN code name. It is not a state.
- **CIN** — the 21-character Corporate Identification Number of a company in India. It holds the listing status, industry, state, year, kind of company and registration number.

<br />

<h2 id="json-words">🧾 JSON words</h2>

- **Canonical JSON** — the RFC 8785 form of JSON, in which equal data always has equal text. `hashJson` hashes it. See [json](./brain/modules/json/README.md).
- **JSON Merge Patch** — a partial document, defined by RFC 7396, in which `null` removes a key.
- **JSON Patch** — a list of operations that edits a document, defined by RFC 6902.
- **JSON Pointer** — text such as `/items/0/name` that names one place in a document, defined by RFC 6901.

<br />

<h2 id="language-words">🗣️ Language words</h2>

- **Key phrase** — a run of words with no stop word, punctuation or line break inside it, such as `machine learning`. `extractKeyPhrases` ranks them. See [language](./brain/modules/language/README.md).
- **Minor unit** — the fraction of a currency, such as a cent or a paisa.
- **Phonetic code** — a short code for how an English word sounds, so words that sound alike share one. `getSoundex`, `getMetaphone` and `getDoubleMetaphone` return one. See [language](./brain/modules/language/README.md).
- **Stem** — the part of a word its forms share, such as `run` for `running`. `stemWord` returns the Porter2 stem, which is not always a word.
- **Stop word** — a word so common that it says little about the subject of a text, such as `the`. `removeStopWords` and `extractKeywords` drop these words, and `extractKeyPhrases` ends a phrase at one.

<br />

<h2 id="llm-words">🤖 LLM words</h2>

- **Error kind** — what `parseLlmError` says went wrong, such as `rateLimit` or `contextTooLong`. See [llm](./brain/modules/llm/README.md).
- **Cut-off stream** — a streamed reply that ends with no end marker and no finish reason, so part of it is missing. `readLlmStream` rejects for one.
- **Schema warning** — one entry of the list `toToolSchema` returns: a change made to a schema, or a provider limit it passes. See [llm](./brain/modules/llm/README.md).
- **Assistant turn** — what a model wrote in one reply, in the provider's own shape, sent back with the next request. `readLlmResponse` and the stream readers give it as `turn`. See [llm](./brain/modules/llm/README.md).
- **Tool schema** — the JSON Schema of the arguments of a tool, in the form one provider accepts.

<br />

<h2 id="locale-data-words">🗺️ Locale data words</h2>

- **Calling code** — the digits that start an international telephone number of a country, such as `91`. Several countries can share one. See [locale-data](./brain/modules/locale-data/README.md).
- **Minor digits** — how many digits ISO 4217 puts after the decimal point of a currency, such as `2` for `HUF` and `0` for `JPY`.
- **Subdivision** — a state, province or other part of a country with an ISO 3166-2 code, such as `US-CA`.
- **User-assigned code** — a code ISO 3166-1 leaves free for anyone to give a meaning, such as `XK`, which stands for Kosovo.

<br />

<h2 id="markdown-words">📝 Markdown words</h2>

- **Fenced code block** — a Markdown block opened and closed by a run of at least three backticks or tildes. `extractCodeBlocks` reads these blocks. See [markdown](./brain/modules/markdown/README.md).
- **Front matter** — the YAML or TOML block at the top of a Markdown file, opened and closed by `---` or `+++`. `splitFrontMatter` separates it from the body, and `extractHeadings` skips both forms.
- **Heading anchor** — the GitHub slug of a Markdown heading: lower case, punctuation and images removed, spaces turned to `-`, with `-1`, `-2` and so on when the same slug repeats. `extractHeadings` returns these anchors.

<br />

<h2 id="money-words">💰 Money words</h2>

- **Minor unit** — the smallest unit a currency counts in, such as a cent or a yen. A money amount is a whole number of them. See [money](./brain/modules/money/README.md).
- **Money value** — a plain `{ amount, currency }`: minor units and an ISO 4217 code.

<br />

<h2 id="number-words">🔢 Number words</h2>

- **Interpolation** — finding the value at a position between two others, where `0` is the start and `1` the end.
- **Largest-remainder method** — splitting an integer total in proportion to weights by giving each part the floor of its exact share, then one leftover unit each to the largest fractional remainders. Also called the Hamilton method. See [number](./brain/modules/number/README.md).
- **Rounding mode** — the rule for a value between two steps, such as `halfEven` or `floor`.

<br />

<h2 id="object-words">🧱 Object words</h2>

- **Object change** — one entry of what `diffObjects` returns: a path, a kind and the values before and after. See [object](./brain/modules/object/README.md).
- **Object path** — text such as `a.b[0].c`, or a list of segments, that names one nested value.

<br />

<h2 id="password-words">🔑 Password words</h2>

- **Password strength** — the guessability estimate `getPasswordStrength` returns: a score from 0 to 4, a guess count and reason codes. A high score is not a promise that the password is safe. See [password](./brain/modules/password/README.md).

<br />

<h2 id="phone-words">📞 Phone words</h2>

- **E.164** — the standard form of a telephone number: `+`, the country calling code and the number, digits only. See [phone](./brain/modules/phone/README.md).
- **Trunk prefix** — the digits people dial before a national number, such as the `0` in `020 7946 0958`.

<br />

<h2 id="qr-code-words">🔳 QR code words</h2>

- **Error correction level** — how much of a QR code can be damaged and still be read, one of low, medium, quartile and high. See [qr-code](./brain/modules/qr-code/README.md).
- **Mask** — one of 8 patterns that turn over data modules of a QR code, so that no large plain areas are left. `createQrCode` picks the one with the lowest penalty.
- **Module** — one dark or light square of a QR code.
- **QR code** — a square barcode of ISO/IEC 18004 that a phone camera reads. See [qr-code](./brain/modules/qr-code/README.md).
- **Quiet zone** — the light margin around a QR code, 4 modules wide.
- **Version** — the size step of a QR code, from 1 (21 modules a side) to 40 (177).

<h2 id="prompt-words">💬 Prompt words</h2>

- **Neutral message list** — the chat in one shape that no provider owns, which the prompt package converts to each provider's shape.
- **Part** — one piece of a message's content: text, an image, a file, a tool call, reasoning or a provider part.
- **Provider part** — a part only one provider knows, kept as it came so that a round trip loses nothing.
- **Untrusted text** — text someone else wrote, such as a web page, that a model must read as data and not as instructions. See [prompt](./brain/modules/prompt/README.md).

<br />

<h2 id="random-words">🎲 Random words</h2>

- **Secure random** — random numbers that nobody can predict, from the system's `crypto` source. `getSecureRandom` returns one. See [random](./brain/modules/random/README.md).
- **Seed** — the value a random sequence starts from. The same seed gives the same sequence.

<br />

<h2 id="redact-words">🕶️ Redact words</h2>

- **Mask** — the text with some characters replaced by `*`, in its original shape. See [redact](./brain/modules/redact/README.md).
- **Placeholder** — a numbered marker such as `[EMAIL_1]` that stands for a value `redactText` took out.
- **Redact** — to replace a secret in a longer text with a marker such as `[REDACTED]`.
- **Vault** — the record from each placeholder to its original value. It is as private as the text itself.

<br />

<h2 id="search-words">🔍 Search words</h2>

- **BM25** — a formula that ranks texts for a query by how often its words appear and how rare they are. `rankTexts` uses it.
- **Cosine similarity** — the cosine of the angle between two vectors, from `-1` (opposite) through `0` (orthogonal) to `1` (the same direction). See [search](./brain/modules/search/README.md).
- **Fuzzy match** — a candidate whose characters contain a query in order, ranked for a command palette. `findFuzzyMatches` returns these matches.
- **Search query** — what a person types in a search box: words, `"phrases"`, `-exclusions` and `field:value`. `parseSearchQuery` reads it into terms.
- **Typo** — a missing, extra, wrong or swapped character. `searchItems` allows a few in longer words.
- **Reciprocal rank fusion** — combining ranked lists by scoring each item as the sum of `weight / (constant + rank)` over the lists that hold it.

<br />

<h2 id="shell-words">🐚 Shell words</h2>

- **POSIX shell** — a command shell such as `sh` or `bash` that follows the POSIX quoting rules. See [shell](./brain/modules/shell/README.md).

<br />

<h2 id="sse-words">📡 SSE words</h2>

- **Server-sent events** — the HTML standard for a response that stays open and sends events as `text/event-stream`. See [sse](./brain/modules/sse/README.md).
- **Keep-alive comment** — a line that starts with `:`, which carries no event and keeps a quiet connection open.
- **Last event id** — the last `id` a stream has sent. A client that reconnects sends it as `Last-Event-ID`.

<br />

<h2 id="statistics-words">📊 Statistics words</h2>

- **Geometric mean** — the `n`th root of the product of `n` numbers, equal to the exponential of the mean of their logarithms. See [statistics](./brain/modules/statistics/README.md).
- **Harmonic mean** — the count of numbers divided by the sum of their reciprocals. See [statistics](./brain/modules/statistics/README.md).
- **Largest triangle three buckets** — a way to thin a series for a chart: split the points into buckets and keep from each the one that makes the largest triangle with its neighbours. See [statistics](./brain/modules/statistics/README.md).
- **Outlier** — an item whose value sits outside Tukey fences, or whose sample z-score is above a threshold. See [statistics](./brain/modules/statistics/README.md).
- **Spearman correlation** — the Pearson correlation of the ranks of two values, with tied values given their average rank. See [statistics](./brain/modules/statistics/README.md).
- **Wilson score interval** — a range for a proportion that stays inside 0 through 1 and is honest for few trials. See [statistics](./brain/modules/statistics/README.md).

<br />

<h2 id="string-words">🔤 String words</h2>

- **Code point** — one Unicode scalar value. A letter with a combining mark is two code points. See [string](./brain/modules/string/README.md).
- **Code unit** — one UTF-16 unit, the unit of built-in `length`. A character outside the Basic Multilingual Plane is two code units.
- **Display width** — the monospaced columns a text occupies. An East Asian wide character or an emoji grapheme is 2; a combining mark is 0.
- **Grapheme** — what a reader sees as one character, so a family emoji, a flag, a letter with a combining mark and `\r\n` are each one. A function that counts or cuts characters counts graphemes by default.
- **Strong character** — a character whose Unicode Bidi_Class is L, R or AL. `getTextDirection` uses the first strong character, or the majority of them.

<br />

<h2 id="token-words">🎟️ Token words</h2>

- **Token** — the unit a language model counts text in. The caller's `countTokens` says how many a text holds. See [token](./brain/modules/token/README.md).

<br />

<h2 id="tree-words">🌳 Tree words</h2>

- **Forest** — a list of trees. The tree package takes and returns forests, because a menu or a comment list has several roots; `buildTree` makes one from flat items and `buildTreeFromPaths` from paths. See [tree](./brain/modules/tree/README.md).

<br />

<h2 id="types-words">🧬 Types words</h2>

- **Branded type** — a base type with a tag, so two values of the same base type cannot be mixed up. `Brand` makes one. See [types](./brain/modules/types/README.md).
- **Built-in** — a function, date, regular expression, promise, error or other object of the runtime, which the types of this package leave as it is.

<br />

<h2 id="unicode-words">🕵️ Unicode words</h2>

- **Confusable skeleton** — the form that two look-alike texts share, such as `paypal` in Latin letters and with a Cyrillic `а`. See [unicode](./brain/modules/unicode/README.md).
- **Hidden character** — a character a reader cannot see, or that looks like a blank.
- **Mixed script** — letters of writing systems that ordinary writing does not mix, such as Latin with Cyrillic.
- **Tag character** — an invisible copy of an ASCII character, which can carry hidden text.

<br />

<h2 id="url-words">🔗 URL words</h2>

- **Data URL** — a `data:` URL that carries its content in itself. See [url](./brain/modules/url/README.md).
- **Path pattern** — a path with placeholders, such as `/users/:id/*`. `matchPathPattern` reads it and `formatPathPattern` fills it.
- **Public suffix** — an ending under which names are registered, such as `com`, `co.uk` or `github.io`, as the [Public Suffix List](https://publicsuffix.org) names them.
- **Registrable domain** — a public suffix and the one label before it, such as `example.co.uk`: the part of a host that somebody registers. See [url](./brain/modules/url/README.md).
- **Relative reference** — a URL without a scheme, such as `/a?b=1`, `#top` or `//host/path`, that a browser resolves against the current page.
- **Tracking parameter** — a query parameter that records where a visit came from, such as `utm_source` or `gclid`.

<br />

<h2 id="validate-words">✅ Validate words</h2>

- **Format check** — a function that takes text and answers `true` or `false`: is this text in the format? It reads the text only. See [validate](./brain/modules/validate/README.md).
- **Safe redirect** — a redirect target that keeps a browser on the same site, or on a site that is allowed.
- **Zod-backed check** — a format check whose answer is the one the matching Zod schema gives, with no rule added or removed.
- **Card brand** — the payment network `getCreditCardBrand` names from the issuer prefix, such as `visa` or `mastercard`.
- **Parcel carrier** — the carrier `getParcelCarrier` names from a tracking number: `ups`, `fedex`, `usps`, `dhl`, `amazon` or `postal`, the postal operator of the country an S10 number ends in.
- **Tracking number** — a parcel identifier whose format, and check digit where it has one, `isTrackingNumber` accepts for a parcel carrier.
- **Public IP address** — an IPv4 or IPv6 address that `isPublicIp` accepts as globally reachable. A hostname is resolved first, and the connection is made to the checked address.
- **Bank code** — the national clearing identifier of a bank or branch, such as a UK sort code, an Australian BSB or an Indian IFSC. A valid shape does not say that the code is issued.
- **Card expiry** — the month and year through which a payment card stays valid, as `isCardExpiry` reads it.
- **Safe relative path** — a relative path that `isSafeRelativePath` accepts: it cannot leave the folder it is joined to, on Windows or POSIX, from the text alone.
- **CUSIP** — a 9-character identifier of a North American security, checked by `isCusip`.
- **SEDOL** — a 7-character identifier of a security on the London Stock Exchange, checked by `isSedol`.
- **LEI** — a 20-character Legal Entity Identifier under ISO 17442, checked by `isLei`.
- **UPI ID** — a payment address of the form `name@handle`.

<br />

<h2 id="yaml-words">📄 YAML words</h2>

- **Core schema** — the YAML 1.2 rules that give plain text a type: `true`, `false`, `null`, numbers, and text for the rest. See [yaml](./brain/modules/yaml/README.md).
- **Anchor and alias** — `&name` marks a value and `*name` repeats it.
- **Merge key** — the key `<<`, which puts the keys of another map into this one. It comes from YAML 1.1.

<h2 id="unit-words">📏 Unit words</h2>

- **Unit name** — the text that names a unit of measure, such as `kilometer` or `fahrenheit`: the identifier `Intl` uses where it has one. See [unit](./brain/modules/unit/README.md).
- **Kind of measure** — what a unit measures, such as length or mass. Only units of one kind convert into each other.

<h2 id="version-words">🔖 Version words</h2>

- **Version** — three numbers, `major.minor.patch`, with an optional pre-release after `-` and build data after `+`, as SemVer 2.0.0 defines it. Comparing and ranges also take one to four numbers, as app stores and browsers write them. See [version](./brain/modules/version/README.md).
- **Pre-release** — a version that comes before its release, such as `2.0.0-rc.1`.
- **Version range** — the versions a `package.json` accepts, such as `^1.2.0 || >=3`. `satisfiesVersionRange` tests a version against it.

<br />

<h2 id="verification-words">✅ Verification words</h2>

- **Bar** — what [verification D-003](./brain/modules/verification/README.md#d-003) says a review must meet; a review is done when the bar is met.
- **Checklist** — the short list in [verification](./brain/modules/verification/README.md#checklist) of what "verified" means for a package.
- **Decision line** — a `@decision` line in a function's JSDoc: one sentence that states a deliberate choice about that function. Only the Owner changes one. See [Function documentation](../CONTRIBUTING.md#function-documentation).
- **Declared range** — the inputs a function says it accepts, in its types and JSDoc. It is enforced and never widened without a real caller.
- **Fitted limit** — the size limit of a package entry that [verification D-005](./brain/modules/verification/README.md#d-005) requires: the smallest step of 0.01 kB that leaves at least 2% **Size headroom** over the built size. `pnpm size:fit` writes it, and `check:package` fails on any other limit.
- **Size headroom** — the share of a size limit an entry does not use: (limit − size) ÷ limit.
- **Verified** — a package that meets the [checklist](./brain/modules/verification/README.md#checklist).

<br />

<h2 id="zip-words">🗜️ Zip words</h2>

- **Entry** — one file or folder listed in a ZIP archive. See [zip](./brain/modules/zip/README.md).
- **ZIP bomb** — a small archive that unpacks to an enormous size.
- **Zip slip** — a path in an archive, such as `../x`, that writes a file outside the folder it is unpacked into.
- **ZIP64** — the extension of the format for more than 65,535 files or 4 GB.

<h2 id="xml-words">📰 XML words</h2>

- **CDATA section** — text between `<![CDATA[` and `]]>`, in which `<` and `&` stand for themselves. See [xml](./brain/modules/xml/README.md).
- **DOCTYPE** — the `<!DOCTYPE …>` part of a document, which can declare entities. The XML package skips it.
- **Well formed** — text that follows the writing rules of XML, such as one root element and every start tag closed.

<br />

<h2 id="docs-words">🧭 Docs and workflow words</h2>

- **Full checks** — `pnpm tasks`, then `pnpm check`. A task's acceptance line "full checks pass" means both. See [`AGENTS.md`](../AGENTS.md#commands).
- **Generated block** — the **Next up** list or a module's task table, written by `pnpm tasks` (`scripts/task-board.mjs`) between `BEGIN GENERATED` and `END GENERATED` markers. Never edited by hand. See [Generated blocks](./GUIDE.md#generated-blocks).
- **In flight** — a task that has a `task/<module>-T-nnn` branch or an open pull request. In progress means the branch exists with no pull request yet; in review means the pull request is open. See [`AGENTS.md`](../AGENTS.md).
- **Invariant** — a rule no change may break, listed in [`product.md`](./brain/product.md#invariants).
- **Module** — one area of the product, as a folder under `brain/modules/` with a README and its task files. Each library under `packages/` is a top-level module. See [Which layout?](./GUIDE.md#which-layout).
- **Module path** — a module's id: its folder names under `brain/modules/` joined with `/`, such as `array`.
- **Next task** — the Ready task with the lowest number in the first module, in the order the brain lists them, that has one, unless the Owner names a different one. See [the next-task rule](./brain/README.md#next-task-rule).
- **Owner** — the person who makes product decisions and merges pull requests. Agents never decide for the Owner.
- **Public-safe** — free of secrets and of anything sensitive, so safe to publish. Every doc must be. See [Public-safe docs](./GUIDE.md#public-safe-docs).
- **Ready task** — a task with status `todo` whose `depends_on` tasks are all `done`.
- **Sub-module** — a module nested inside another module's folder, listed in the parent's README.
- **Task** — one small piece of work, sized for one session, as a `T-nnn-<slug>.md` file in its module's folder. Its id is `<module path>/T-nnn`. A module's task list is its plan.
