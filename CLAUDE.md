# CLAUDE.md

This file is for Claude Code when working inside this repo. Every rule given
here is **mandatory** — follow it even if it is not written in the request.

## Project at a glance

**Manzil** (domain: manzil.bond) — a Tauri 2 desktop app for running NVIDIA
NIM models in Claude Code.

```
Claude Code --(Anthropic /v1/messages)--> proxy.js --(OpenAI /v1/chat/completions)--> NVIDIA
```

- Frontend: Next.js 16 (App Router, static export), React 19, TypeScript
- Shell: Tauri 2 (Rust)
- Storage: SQLite (`tauri-plugin-sql`)
- Proxy: `src-tauri/resources/proxy.js` — zero-dependency Node script

Read `README.md` for the full architecture. This file is only about the
**way of working**.

## MEMORY.md — the most important rule

**Every time you build something, change something, or make a decision,
write it in `MEMORY.md` immediately.** Do not wait for the work to finish —
write after every step, otherwise this information will be lost when the
context window runs out.

What to write:

- Created a new file/component/module → one line: what, where, why
- Made an architectural decision (e.g. "used a JSON file instead of SQLite
  because X") → decision + reason
- Fixed a bug that could recur → symptom + fix
- Something still incomplete/TODO → write clearly what remains
- User stated a permanent preference (e.g. "always use pnpm",
  "write comments in Roman Urdu") → put it in the "Preferences" section of
  `MEMORY.md`

Format: short, dated, bullet-point. Do not write whole paragraphs — the next
session (whether Claude Code or something else) should be able to scan it
quickly.

```markdown
### 2026-09-16

- Added a model-catalog hook (since removed — the catalog is hardcoded in `models.ts`).
- Decision: kept the proxy zero-dependency (no express/axios) so node_modules
  does not have to be bundled into the Tauri bundle.
- TODO: API key is still in plain SQLite; adding the stronghold plugin is
  pending if encryption is wanted.
```

`MEMORY.md` should not be file-size capped — if it gets too heavy, summarize
old entries and condense them into a "## Archive" section, but never remove
decisions and unresolved TODOs.

## Way of working

1. **Read `MEMORY.md` and `README.md` first** — this shows what the
   previous context was and whether a decision was already made.
2. **Follow the coding conventions in `AGENT.md`** (naming, file placement,
   comment style).
3. **Check `SKILLS.md`** — if the task matches a documented pattern (e.g.
   adding a new Tauri command, creating a new hook), repeat that pattern;
   do not invent a new one.
4. Do the work.
5. **Update `MEMORY.md`** — never skip this step.
6. If the user has given a new standing rule ("always do X"), write it in
   this `CLAUDE.md` or in the Preferences section of `MEMORY.md` as well,
   so it is remembered next time.

## Hard constraints (do not change, reference only)

- `src-tauri/resources/proxy.js` must stay **zero-dependency** — no
  `require()` of an npm package. If a feature needs a dependency, first
  write in `MEMORY.md` that you are breaking this constraint and why.
- `proxy.js` is embedded in the Rust binary via `include_str!`
  (`src-tauri/src/proxy.rs`), not loaded from a file path — this is
  deliberate (Tauri's dev-mode resource resolver gave the wrong path on
  Windows). Do not move it back to the file-resolve pattern.
- The proxy can run two ways: bundled Node **sidecar**
  (`src-tauri/binaries/`, staged by `pnpm fetch:node`) or system Node
  (fallback). Keep new work in sync across both paths — do not forget to
  handle both variants (`Sidecar`, `System`) of the `RunningProxy` enum in
  `proxy.rs`.
- API key, model, and port are configurable from the UI (saved in SQLite).
  Other settings must stay hardcoded in `src-tauri/src/config.rs` — do not
  create a new settings-page field unless explicitly asked.
- The frontend must stay `output: "export"` (static). Do not add any API
  route, SSR, or server action — Tauri does not run a Node server.
- **With every delivery, the version must be in sync in 3 places** (user's
  standing instruction): `package.json`, `src-tauri/tauri.conf.json`,
  `src-tauri/Cargo.toml` — exactly the same version string in all three.
  **Always bump only the patch number +1** (1.0.2 → 1.0.3 → 1.0.4 ...) —
  whether the change is small or big, never bump minor/major (user said
  explicitly: started at 1.0.1, +1 every time). Do not forget to add an entry
  for every version in the `RELEASES.md` changelog.
- **Do NOT ship `src-tauri/Cargo.lock` in the repo/zip** (user's
  instruction — cargo generates it itself on run/install). It is gitignored.
- **Bundle identifier is always `com.csofts.manzil`** (`tauri.conf.json`).
  Never change it.
- **No UI text is hardcoded** — every string lives in `src/locales/*.json`
  (5 languages). The tray menu too: the Rust side embeds
  `src/locales/*.json` via `include_str!` and reads `tray.show`/`tray.quit`
  from it (`src-tauri/src/tray.rs`) — no separate Rust translation table.
- **Tauri plugins: the Rust crate and NPM package major.minor must
  match** — `tauri build`/`dev` fails on mismatch. There is no Cargo.lock
  and the NPM side floats with `^`, so both pick up different latests.
  **Do NOT pin Tauri crate versions by hand in Cargo.toml** (did it once,
  turned out wrong) — `scripts/sync-tauri-versions.mjs` sets them from the
  actual versions in `node_modules` to `~X.Y` (`app:dev`/`app:build` and
  `release.yml` run it; run `pnpm sync:tauri` by hand). When adding a new
  Tauri plugin, add both the NPM package and the Cargo crate (name mapping:
  `@tauri-apps/plugin-X` -> `tauri-plugin-X`) — the sync script handles the
  rest.
- **`fetch-node.mjs` is target-driven, not host-driven.** The sidecar must
  be named `node-<target-triple>` and `build.rs` looks for it before the
  build. In CI the `fetch:node` step must be given `TARGET_TRIPLE:
${{ matrix.target }}` (the macOS runner is arm64 — otherwise the Intel
  leg gets the wrong Node). When adding a new matrix target, also add an
  entry in `PLATFORM_MAP`.
- **`package.json` is a user-provided file** — do not change dependency
  versions on your own; only add new packages when needed.
