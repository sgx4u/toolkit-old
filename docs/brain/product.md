---
id: product
type: product
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🧩 Product 🧩</h1>

<h3 align="center">The product in one place: what it is, the rules that must hold, the main flows, and the repo-wide decisions and questions.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/PRODUCT-2563eb?style=for-the-badge&labelColor=353535" alt="Product" />
    <img src="https://img.shields.io/badge/MUST_HOLD-dc2626?style=for-the-badge&labelColor=353535" alt="Must hold" />
</p>
</div>

<br />

> [!NOTE]
> **How to use this file:** the one file an agent reads after [`README.md`](./README.md). Add an invariant when an accepted decision creates a hard rule; never delete one without a decision that supersedes it, and never reuse an id. A decision or question that affects only one module lives in that module's README.

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [What it is](#what-it-is)
- [Facts at a glance](#facts-at-a-glance)
- [Invariants](#invariants)
- [Main flows](#main-flows)
- [Decisions](#decisions)
- [Open questions](#open-questions)

<br />

<h2 id="what-it-is">🎯 What it is</h2>

The toolkit is the `@sgx4u` monorepo of small, typed TypeScript packages that Subhajit publishes to npm and uses across his projects. Every library under `packages/` is a module of these docs, with a manual in `project/<pkg>/`; the private presets under `config/` are tooling and are described in the repository chapters. The [`verification`](./modules/verification/README.md) module says what "verified" means for a package. Install steps and function lists live in each package's README and in [CONTRIBUTING.md](../../CONTRIBUTING.md).

The human version of this story is the [manual](../project/README.md). The words used here are in the [glossary](../glossary.md).

<br />

<h2 id="facts-at-a-glance">📦 Facts at a glance</h2>

```text
name        sgx4u toolkit: typed TypeScript packages for npm, a pnpm workspace
stack       Node · TypeScript strict, ESM · pnpm + Turborepo · Vitest · tsdown · Prettier · ESLint · lefthook
layout      libraries under packages/<pkg>, private tooling presets under config/<name>, one docs/ for the repo
modules     array · astronomy · async · boolean · cache · chunk · codemap · color · contrast · crypto
            data-format · date-time · diff · email · embedding · emoji · encoding · error · event · file
            function · geo · git · glob · holiday · html · http · id · india · json · language · llm
            locale-data · markdown · money · number · object · password · phone · prompt · qr-code · random
            redact · search · shell · sse · statistics · string · token · tree · types · unicode · unit · url
            validate · version · xml · yaml · zip · verification → README.md#modules
branches    develop (default, PR only) → beta and production · work on task/<module path with - for />-T-nnn
commands    pnpm check (what CI runs) · pnpm tasks (task board) · full list in AGENTS.md
```

<br />

<h2 id="invariants">🛡️ Invariants</h2>

Rules no change may break. Each links the decision or module that owns it.

- **I-1** Only the Owner accepts a decision, answers a question or cancels a task. An agent writes a new decision `proposed`, or `accepted` only when the Owner already agreed to it in the conversation, with the date and a short quote of the Owner's words. → [Brain rules](./README.md#who-decides)
- **I-2** The package follows the toolkit's rules: `turbo boundaries` passes, only the Owner publishes, a change a caller of a released library can notice carries a changeset, and ranges are `workspace:` and `catalog:`. → [CONTRIBUTING](../../CONTRIBUTING.md)
- **I-3** No doc holds a secret or anything sensitive; every doc is safe to make public. → [Public-safe docs](../GUIDE.md#public-safe-docs)
- **I-4** Every published tarball carries the root `LICENSE`, packed by pnpm; no package keeps its own copy. → [D-001](#d-001)
- **I-5** The release branch of a library's newest major follows `production`: it takes no pull request and no changeset. → [D-002](#d-002)
- **I-6** A function lives in the package of its subject, whatever the size of that package. → [D-003](#d-003)
- **I-7** A function handles the general use case, and no input its types allow crashes or hangs it. Code for a case nobody meets in practice does not go in. An argument that would give a wrong result is a clear error, not a silent one. → [D-004](#d-004), [D-005](#d-005)

<br />

<h2 id="main-flows">🌊 Main flows</h2>

```text
agent loop   edit code and the task file → pnpm tasks → pnpm check → pull request
ci           lint (with pnpm tasks --check), typecheck, test, then the package checks and the pack check
docs         task files → pnpm tasks → Next up list and module task tables between the markers → pnpm tasks --check proves they are current
```

<br />

<h2 id="decisions">⚖️ Decisions</h2>

Repo-wide decisions. A decision only one module cares about lives in that module's README. Only the Owner accepts a decision; one the Owner already agreed to is written `accepted`, with the date and a short quote.

<h3 id="d-001">⚖️ D-001 · Every tarball carries the root `LICENSE`, packed by pnpm</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-18, accepted by the Owner: "Remove it"

**Source.** The Owner chose "Remove it" when asked whether each package should copy the root licence at pack time: pnpm packs it, and the check stays.

**Context.** The toolkit keeps one `LICENSE`, at the repository root. When a workspace package has no `LICENSE` of its own, `pnpm pack` and `pnpm publish` put the root one in its tarball, byte for byte, with no lifecycle script. Every publish path of this repository packs with pnpm: the release workflow, the beta snapshots and the `pkg-pr-new` previews.

**Decision.** No package keeps or copies a `LICENSE`; pnpm packs the root one. `scripts/check-pack.mjs` fails a tarball that has no `LICENSE`.

**Options.**

- **Let pnpm pack the root file** — chosen. One licence file, no script, and a check that every tarball has it.
- **Copy it in a `prepack` script** — rejected: it repeats what pnpm already does, and adds a script and a git-ignored file to every package.
- **A committed copy in every package** — rejected: duplicate files to keep in step.

**Consequences.**

- A package must be packed with pnpm from the workspace; `npm pack` inside a package folder would leave the licence out, and the pack check would fail.
- Package READMEs link to the root `LICENSE` by its GitHub URL, `https://github.com/sgx4u/toolkit/blob/develop/LICENSE`, because a `../../` link leaves the package folder and has nothing to point at in an unpacked tarball.

<h3 id="d-002">⚖️ D-002 · Each major of a library has a release branch that follows production</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-19, accepted by the Owner: "Is it possible to have a script or some automation that will auto sync production with the latest release branch" and, on a dist-tag per major, "Yes"

**Source.** The Owner asked for the release branch to exist from the first release and to follow `production` by itself, for the README links to point at it, and agreed to one dist-tag per older major.

**Context.** npm takes any unused version at any time, so an older major can still get fixes after a newer one is out. Those fixes need a branch that starts at the last release of that major. The package README is also shown on npm, away from the repository, so its links need a branch name that keeps holding the released code of that major.

**Decision.** Every library has one branch per major, `release/<package>/v<major>`. While that major is the newest, `production` publishes it, and after each publish `release.yml` moves the branch of every published library to the published commit; a first version of a new major creates its branch. Once a newer major is out, the branch stops following and takes fixes for its own major, published with the dist-tag `latest-v<major>`. The package README links to the library's files on its release branch. `scripts/release-line.mjs` holds the names.

**Options.**

- **A release branch from the first release, synced by the workflow** — chosen. The links never move, and the branch is at the right commit the day an older major needs a fix.
- **Create the release branch by hand when a newer major ships** — rejected: the links would have to point at `production` first and move later.
- **A second, locked branch per major beside the release branch** — rejected: two branches per major for one job.
- **One `previous` dist-tag for every older major** — rejected: two older majors would share one tag.

**Consequences.**

- A release branch that follows `production` takes no changeset; the `select-mode` job of `release.yml` fails such a push ([I-5](#invariants)).
- The release GitHub App is a bypass actor of the `protect-releases` ruleset, so the sync can push without a pull request.
- A function added on `develop` has a README link that leads nowhere until it is released.
- The first release branch of a library is pushed by the Owner with its `1.0.0` tag.

<h3 id="d-003">⚖️ D-003 · A function lives in the package of its subject</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-22, accepted by the Owner: "if something belongs to somewhere else then we should make that change."

**Source.** The Owner asked for every package to be checked for functions that fit better elsewhere. They said "If a move is correct then create that package and move the function.", that an earlier release or decision is no reason to leave a function where it is, and that "each package will grow eventually, so do not think only 2 functions so no need for separate package. If it is a function that can fit better in a different package then we should do that."

**Context.** A package name is how a person finds a function. Nobody looks for a mean in an array package, for Base64 in a text package or for the holidays of Japan in a date package. A package that holds several subjects also makes each install carry the data of all of them.

**Decision.** A function lives in the package whose name says what the function is about. When no package fits, it gets one, also when it is the only function. The number of functions, an earlier release and the work of a move are not reasons to leave a function in the wrong package.

**Options.**

- **One package per subject, of any size** — chosen.
- **A new package only from four functions up** — rejected by the Owner: a package grows.
- **Subpaths of one large package** — rejected: every install would still carry all the data, and the name would still not say what is inside.

**Consequences.**

- A function that builds on another package depends on it and does not copy it. The direction is from the special to the general: `search`, `emoji`, `redact`, `language` and `markdown` depend on `string`, `markdown` also on `html`, `email` on `validate`, `holiday` and `astronomy` on `date-time`, `contrast` on `color`, and `chunk` on `token`. A general package never depends on a special one, so `string`, `array` and `date-time` have no dependencies.
- A private helper of a few lines may exist in two packages when a dependency would cost more than the copy, such as the sRGB conversion of `contrast` and `color`.
- A function stays with the engine it runs on when it cannot work without that engine's private parts: cron, recurrence rules, business time and iCalendar files stay in `date-time`.
- A format check stays in `validate`, whatever the format is about: `isEmail`, `isE164` and `isHexColor` are there.
- Moving a released function is a breaking change of the package it leaves, with the new import in the changeset.
- A dependency is published before the packages that use it.
- A module decision about a function that moved holds in the function's new package.

<h3 id="d-004">⚖️ D-004 · A function serves the general use case and is guarded against a crash</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "our goal is to make utility/helper functions for general use case and protect the system from crashes with sufficient guards and not get paranoid about covering every extreme case."

**Source.** The Owner asked for the remaining packages to be rebuilt, not copied, because their code solved cases that are not practical. The example: "if we make a year related utility function then it is sufficient to validate till 9999".

**Context.** Code for input nobody passes makes a function longer, slower and harder to read, and every such case needs its own rule and test. Code with no guard at all can take down the program that calls it.

**Decision.** A function handles the input people have in practice, in the range they use. Outside that range it gives a plain answer, such as `undefined`, `false` or a clamped value, and never crashes, hangs or runs out of memory. A guard is as small as that needs.

**Options.**

- **General use, with guards against a crash** — chosen.
- **A right answer for every imaginable input** — rejected by the Owner: "we should not chase all extreme cases."
- **No guards** — rejected by the Owner: "we will put guards so that any input does not crash the function".

**Consequences.**

- A function says its range in the JSDoc when a reader could expect more, such as a year up to 9999.
- The input sweep of a package calls every export with awkward values and accepts only a return, or the errors the package documents.
- A review finding about an extreme case is not a defect unless it is a crash or a hang, in line with [verification D-003](./modules/verification/README.md#d-003).
- [Q-001](#open-questions) asks how far this reaches into the packages that throw a `RangeError` on purpose.

<h3 id="d-005">⚖️ D-005 · An argument that would give a wrong result is a clear error</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "I would prefer a clear error than a wrong result."

**Source.** The Owner answered [Q-001](#open-questions), which asked whether the functions that throw a `RangeError` on purpose should stop.

**Context.** Some arguments fit their type and still have no right answer, such as a chunk size of 0. A function can throw, or return something that looks like an answer.

**Decision.** A function that would return a wrong result for such an argument throws a clear `RangeError` that names the argument, or returns `undefined` or `false` where its package answers that way. It never returns a result that looks right and is not.

**Options.**

- **A clear error** — chosen.
- **Never throw** — rejected: a wrong result travels on and is hard to trace back.

**Consequences.**

- An error a function throws on purpose is not the crash [D-004](#d-004) guards against.
- The functions of `array`, `chunk`, `number`, `search` and `statistics` that throw a `RangeError` keep throwing it, and their JSDoc says when.
- A package whose own decision is that nothing throws, such as `string` ([string/D-005](./modules/string/README.md#d-005)) and `date-time`, keeps it.

<br />

<h2 id="open-questions">❓ Open questions</h2>

Repo-wide choices only the Owner can make, each with the default applied meanwhile. Agents never decide a product question: add it here or in the module README with the next `Q-` id, apply the safest default, say so in the pull request, and keep going.

- ✅ **Q-001 — Should the functions that throw a `RangeError` on purpose stop throwing?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "I would prefer a clear error than a wrong result." They keep throwing. Recorded as [D-005](#d-005).
