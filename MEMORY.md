# MEMORY.md

This is the project's running memory. **Claude Code (or any AI agent) writes
here immediately after making/building/deciding anything while working in
this repo** — it is a mandatory rule in `CLAUDE.md`. Don't wait for the work
to finish; write after every step.

Format: a new entry always goes at the **top** (reverse-chronological), dated,
short bullets. No full paragraphs.

---

## 2026-12-08 — Sindhi, Balochi, and Pashto locales added (17 languages total)

- **Three new locale files:** `sd.json` (Sindhi, سنڌي), `bal.json`
  (Balochi, بلوچی), `ps.json` (Pashto, پښتو) — all Perso-Arabic script,
  all RTL. Full 123-key translations from en.json, placeholders intact.
- **Wiring (`src/locales/index.ts`):** all 17 locales imported; `bal`,
  `ps`, `sd` added to `RTL_LOCALES`; native-script `LOCALE_NAMES`.
  Settings dropdown reads `LOCALE_CODES`/`LOCALE_NAMES`, so no other
  frontend change was needed.
- **Tray (`src-tauri/src/tray.rs`):** added `BAL`/`PS`/`SD`
  `include_str!` embeds and match arms, following the existing pattern —
  without them, tray labels would fall back to English for these locales.

## 2026-12-08 — 7 new locales added; ar/de/ur/hi reviewed (12 languages total)

- **New locales (full 123-key translations from en.json):** Bengali (bn),
  Farsi (fa), French (fr), Italian (it), Japanese (ja), Chinese (zh),
  Vietnamese (vi). All verified: 123/123 keys, placeholders intact.
- **Existing locales reviewed:** ar (5 fixes — dropped redundant English
  glosses, tray = "شريط النظام"), ur (1 fix — "encrypted" → "انکرپٹڈ"),
  hi (2 fixes — "working example" mistranslation, gender agreement);
  de needed no changes.
- **Wiring (`src/locales/index.ts`):** all 12 locales imported; `fa`
  added to `RTL_LOCALES`; native-script `LOCALE_NAMES`. Settings dropdown
  reads `LOCALE_CODES`/`LOCALE_NAMES`, so no other code change was needed.

## 2026-12-08 — Punjabi locales added: Gurmukhi (pa) and Shahmukhi (pnb)

- **Two new locale files:** `pa.json` (Punjabi in Gurmukhi, LTR) and
  `pnb.json` (Punjabi in Shahmukhi, RTL) — same Punjabi translation in
  two scripts, 123/123 keys each, placeholders and markdown preserved.
- **Wiring:** `src/locales/index.ts` imports both, `LOCALE_NAMES`
  pa "ਪੰਜਾਬੀ" / pnb "پنجابی", `pnb` added to `RTL_LOCALES`.
  `src-tauri/src/tray.rs` also embeds both JSONs (`include_str!` +
  match arms) so the tray menu translates too — otherwise it would
  silently fall back to English. Total locales now 14.

## 2026-12-08 — RELEASES.md corrected: releases v1.0.6–v1.0.8 do exist

- **Correction:** RELEASES.md claimed "No release has been published
  yet" and "no git tags" — wrong. GitHub has 3 published releases
  (v1.0.6 2026-10-13, v1.0.7 2026-11-23, v1.0.8 2026-12-08, 17 assets
  each) and tags v1.0.0–v1.0.8. The earlier check only looked at the local
  clone, which had no tags fetched. Lesson: verify releases/tags via the
  GitHub API, never from the local clone alone.
- **Release history section rewritten** with a real release table
  (version, published date, tag commit, what shipped) and exact dates on
  the version sections.
- **Shipped v1.0.8 has 13 models, not 16:** the 3 safety classifiers were
  removed before the v1.0.8 tag (`6050e28`). The GitHub release notes
  still say 16 — that text is stale.

## 2026-12-08 — release.yml translated to English

- **`.github/workflows/release.yml` fully English now** (comments, step text,
  and the user-facing `releaseBody` string). Only 3 spots were Roman Urdu:
  the icons comment, the Node sidecar comment, and the release page text
  ("Downloads are below — pick the right file for your OS."). YAML verified
  to parse; no logic changed.
- **Two factual fixes in the header:** example tag `v1.1.11` → `v1.0.9`
  (current version is 1.0.8), and "Windows only" → builds for macOS
  (Apple Silicon + Intel), Linux (x86_64), and Windows (x86_64), matching
  the matrix.
- **Uploaded via browser web UI** (commit `f5e23e1`) — workflow files get
  403/404 for both the stored PAT and the GitHub App, so they cannot be
  pushed via the API.

## 2026-12-08 — Docs translated to English; catalog now 13 models; version 1.0.8

- **All .md files translated to English** (user instruction: English only in
  .md files — the old "write MEMORY.md bullets in Roman Urdu" rule is
  overridden). This file translated in full; dated history kept as-is, only
  statements about the current state corrected.
- **Model catalog now 13 models** (was 16 after the 2026-12-05 refresh): the
  3 safety classifiers were removed on 2026-12-08 —
  `nemotron-3.5-content-safety`, `llama-3.1-nemotron-safety-guard-8b-v3`,
  `llama-3.1-nemoguard-8b-topic-control` (commits 4dfba70, 08d4375).
  Classifiers are not useful for Claude Code work. `src/lib/models.ts` ↔
  `proxy.js` `MODEL_OVERRIDES` still 1:1 (13/13). Default model unchanged:
  `moonshotai/kimi-k3.1-pro`.
- **Version now 1.0.8** (downgraded from 1.0.9 on 2026-12-08, commit
  6256ac6), in sync in all 3 places (package.json, tauri.conf.json,
  Cargo.toml).
- **README** now has an architecture diagram, a 13-model catalog table, and
  a CI status section.

---

## 2026-12-05 — CI fix: `test:unit` script never existed

- **Problem:** CI was failing on every push — the "Unit tests" step ran
  `pnpm run test:unit`, but no such script ever existed in `package.json`
  (no `test:unit`, no `test:rust`, no `test:e2e`). The repo has no test
  files, no test runner, and not a single Rust `#[test]`. The workflow was
  broken from the day it was added (PR #9 merge, a106e44) — it has nothing
  to do with the model-update or locale commits.
- **Fix (`.github/workflows/ci.yml`):** "Unit tests" replaced with `pnpm lint`
  - `pnpm typecheck` steps; "Rust tests" runs `cargo test` instead of
    `pnpm run test:rust` (working directory `src-tauri`) — there are zero
    tests, but this compiles the whole Rust backend and catches compile
    breakage. Header comment also updated to match the real state.
- **Verified:** `pnpm lint` and `pnpm typecheck` both clean in the sandbox
  (exit 0). `cargo test` did not run in the sandbox (cargo not installed) —
  CI installs system deps first, so it will be verified there.
- **Follow-up (same day):** in the first fixed CI run Lint ✓ Typecheck ✓
  passed, but "Rust tests" failed — `build.rs` (`tauri_build::try_build`)
  panics when `src-tauri/binaries/node-x86_64-unknown-linux-gnu` is missing.
  That bundled Node sidecar comes from `scripts/fetch-node.mjs` (gitignored,
  so it is not on the runner); the release workflow already does this
  (`pnpm fetch:node`). Added a "Fetch Node sidecar" step to CI before
  "Rust tests". Verified in the sandbox: the fetch stages the same binary.

## 2026-12-05 — v1.0.9: NVIDIA model catalog refresh (20 → 16 models)

- **Verification sources (2026-12-05):** `build.nvidia.com/models` page (93
  models, checked 4 pages in the browser),
  `integrate.api.nvidia.com/v1/models` (31 models, live API — the proxy
  actually calls this one), `build.nvidia.com/models.md` (93 models,
  llms.txt), and each new model's own official `.md` page (code example:
  endpoint + request fields).
- **12 models removed from NVIDIA — removed** (in none of the three
  sources): `kimi-k3`, `deepseek-v4.1-flash`, `glm-5.3`,
  `nemotron-3-super-120b-a12b`, `gpt-oss-20b`, `mistral-nemotron`,
  `muse-glimmer-30b`, `gemma-4-31b-it`, `llama-3.2-11b/90b-vision`,
  `diffusiongemma-26b-a4b-it`, `llama-guard-4-12b`. Old model pages still
  return HTTP 200 (SPA fallback) — that does not prove a listing, so the
  decision is based on `/v1/models` + the `/models` page.
- **8 newly added:** `kimi-k3.1-pro`, `mistral-large-4-1t-a52b`,
  `minimax-m3.1-flash`, `step-5-preview`, `inkling-2-small`,
  `nemotron-3.5-bolt-e4b`, `nemotron-3.5-super-vl-120b-a12b` (ultra-like
  `chat_template_kwargs.enable_thinking`), `llama-3.1-nemoguard-8b-topic-control`
  (safety). The other 7 new ones have plain examples → `mode: "none"` (no
  reasoning field). `agentic: true` only on tool-calling evidence (NVIDIA
  description / `/v1/models` metadata / benchmark tool-use).
- **Did NOT carry over Kimi K3's values:** K3.1 Pro's example is plain, so
  `reasoning_effort: "max"` + `seed: 0` were not taken — guessing another
  model's value from a different model is the same bug that hit K3 in
  production. Now no catalogued model uses `reasoningEffortValue` (the
  mechanism remains in the code, for future models).
- **Default model:** `moonshotai/kimi-k3` → `moonshotai/kimi-k3.1-pro`
  (`proxy.js` `DEFAULT_MODEL`). `FORCE_DEFAULT_MODEL=true`, so the old
  default would fail every request. Users with the old model saved in
  SQLite must re-pick it in Settings — the code cannot fix that.
- **Deliberately NOT added:** embeddings/rerank, ASR/TTS, image/video gen,
  OCR, biology, tabular (different endpoint/shape); `gemma-3-12b/4b-it`,
  `starcoder2-15b`, `cosmos-reason2-8b` (in `/v1/models` but not on the build
  `/models` page + no verifiable code example found); `ising-1-35b-a3b`
  and `cosmos3-nano-reasoner` (on the build page but not in `/v1/models`).
- **Verified:** `node --check proxy.js` OK; script-checked `models.ts` ↔
  `MODEL_OVERRIDES` 16/16 match, 12 removed ids gone from both files, global
  `reasoning_effort: "medium"` stripped for every model; proxy boot-test
  (`/tmp` copy — `require` fails inside the repo because of `type: module`,
  in production it runs from a temp file): `/v1/models` and `/health`
  show `kimi-k3.1-pro`, log says "model overrides 16 models".
- **One catch the test caught:** `diffusiongemma` was in the enable_thinking
  section, not the mode-none section — it survived the first edit, the 1:1
  match script caught it, then it was removed. Run this script after every
  catalog change from now on.
- Version 1.0.8 → **1.0.9** (synced in all three places + RELEASES.md entry
  - README sync).

---

## 2026-10-13 — v1.0.6: macOS x86_64 sidecar (host vs target)

- **The user edited 3 files himself** (`package.json`, `release.yml`,
  `tauri.conf.json`) and said the crate/npm mismatch was solved, all three
  platforms compile, and to use these files as-is. His changes: dependency
  versions bumped (fs ^2.7.0, shell ^2.5.0 ...), the real updater `pubkey`
  (placeholder gone), publisher/copyright `cSofts`,
  `permissions: contents: write` in `release.yml` and `version: 12` removed
  from `pnpm/action-setup` (now from the `packageManager` field), and he
  also removed my "Align Rust plugin crate versions" CI step (his call —
  the lock/specifiers now align with the crates). The sync script is still
  in `app:dev` / `app:build`. **Risk:** no sync in CI, so if the crates move
  ahead of npm again and the lock stays old, the mismatch can come back —
  then add that step again.
- **Failed only on macOS x86_64:** `build.rs:31 failed to build Tauri
resources: resource path binaries/node-x86_64-apple-darwin doesn't exist`.
  **Cause:** `fetch-node.mjs` picked the target from
  `process.platform-process.arch` (HOST). `macos-latest` = Apple Silicon, so
  even on the `--target x86_64-apple-darwin` leg it built
  `node-aarch64-apple-darwin`. The other 3 passed because their host ==
  target. (The README previously said "not from any target flag" — that was
  now wrong, fixed it.)
- **Fix:** target is now `--target <triple>` > `TARGET_TRIPLE` >
  `TAURI_ENV_TARGET_TRIPLE` > host. Host-specific things (Windows
  `tar.exe`/PowerShell fallback, chmod) are on a separate `hostIsWindows`,
  the `.exe` name on the target. The fetch step in `release.yml` gets
  `env: TARGET_TRIPLE: ${{ matrix.target }}`. Offline test: 6 cases (Intel
  mac, ARM mac, Tauri env, `--target`, host default, unknown triple) give the
  right URL/error. **Download + extract never actually ran on a real runner.**
- Version 1.0.5 -> **1.0.6** (the user's files were on 1.0.5, +1).
- **Note:** on Intel mac `chmod`/exec only happens at runtime; cross-compiling
  only extracts the archive (does not execute), so it is fine on the ARM
  runner too.

---

## 2026-10-12 — v1.0.5: crate/npm mismatch — real cause and correct fix

- **User's report:** same mismatch error even after v1.0.4. The user ran
  `pnpm install` and the lock got `plugin-fs` specifier `^2.6.0` ->
  version **2.7.0**, and asked "why".
- **Answer / my mistake:** `^2.6.0` means "2.6.0 or any newer 2.x" — pnpm
  picks the newest. In v1.0.4 I pinned `~2.4`/`~2.6` in Cargo.toml after
  looking at that day's CI npm versions (shell 2.4, fs 2.6) — i.e. I treated
  npm as "fixed" when it floats too. The user's local lock now has 2.7.0, so
  the pin itself became the mismatch. The pin was a snapshot of one day.
- **Why CI got npm 2.6.0 first (not certain):** two possible causes — an old
  committed lock in the repo (frozen install) or pnpm's release-age delay (a
  newly published version is not picked up for some hours/days). Cannot see
  which from here; the cure is the same either way: make Cargo follow npm's
  actually-installed version.
- **Fix:** new `scripts/sync-tauri-versions.mjs` — reads the version from
  `node_modules/@tauri-apps/*/package.json` and sets the matching crate in
  `src-tauri/Cargo.toml` (`api`->`tauri`, `plugin-X`->`tauri-plugin-X`) to
  `~MAJOR.MINOR`; single-instance (not an npm package) is left alone.
  Tested in the sandbox with fake node_modules: it aligns, is a no-op on
  re-run, and errors cleanly with no node_modules. `package.json` scripts:
  `app:dev`, `app:build` run sync first; new `sync:tauri`. Separate step in
  `release.yml` after `pnpm install` (tauri-action runs `pnpm tauri build`
  directly, not `app:build`). Hand-written pins removed from Cargo.toml.
- **Only `scripts` changed in the user's `package.json`** (sync before two
  scripts + one new `sync:tauri`) — not the dependencies.
- **Limit:** if the user runs `pnpm tauri dev/build` directly (not app:*)
  sync does not run. And that `~X.Y` crate version must exist on crates.io
  (if npm is ahead of the crate, cargo will error).
- **Important advice to the user:** commit `pnpm-lock.yaml` to the repo (not
  included in the zip — it is the user's own) so CI and local pick the same
  npm versions.
- Version 1.0.4 -> **1.0.5**.

---

## 2026-10-12 — v1.0.4: crate/npm version mismatch + Windows tar

- **CI (all three platforms) — `tauri build` stops:** "Found version
  mismatched Tauri packages": `tauri-plugin-shell` crate 2.5.0 vs
  `@tauri-apps/plugin-shell` 2.4.0, `tauri-plugin-fs` crate 2.7.0 vs npm
  2.6.0. Cause: no Cargo.lock (user's instruction) + `"2"` requirement =
  cargo always takes latest. Fix: pin `~2.4` / `~2.6` in `Cargo.toml` (did
  not touch the user's `package.json` — that is the user's). Other plugins
  were not reported, so they match for now, but they can drift in future —
  rule written in `CLAUDE.md`. **Not verified:** the crates' 2.4.x/2.6.x
  versions are expected to exist in the registry (plugins-workspace releases
  npm and crate together) — if not, cargo will say "no matching version",
  and then the npm side must be raised.
- **Windows local — `tar: Cannot connect to C: resolve failed`:** Git's GNU
  tar was first in PATH: it reads `C:\` as `host:path` and cannot extract
  the `.zip` at all. `fetch-node.mjs`: on Windows use
  `%SystemRoot%\System32\tar.exe` (bsdtar), only the archive name + `cwd =
tmpDir`, and a PowerShell `Expand-Archive` fallback. Tested relative
  archive extraction in the sandbox on non-Windows. **Never actually run on
  Windows.**
- **Old `pnpm-lock.yaml` removed from the zip:** it was older than the user's
  new package.json in my zip (no autostart/opener etc.) and would have
  overwritten the user's repo lock.
- Version 1.0.3 -> **1.0.4**.

---

## 2026-10-12 — v1.0.3: GitHub Actions failures on all three platforms

The user sent 4 CI screenshots (macOS x2, Ubuntu, Windows) — three different
real causes came out, all three fixed:

- **macOS (aarch64 + x86_64) — `tsc` fails:** `Sidebar.tsx:62`
  `COLOR_MODES[(i+1) % len]` had type `ColorMode | undefined`
  (`noUncheckedIndexedAccess: true` in `tsconfig`). `?? "dark"` fallback.
  CI log said "Found 1 error"; scanned the other index accesses — all typed
  keys, fine. **My earlier mistake:** my checks were only
  `ts.transpileModule` (syntax), not a real type-check — that is why this
  slipped through. Cannot run `tsc --noEmit` in the sandbox without deps.
- **Ubuntu — `apt-get install` fails:** `libappindicator3-dev` and
  `libayatana-appindicator3-dev` conflict. Removed the first one (Tauri 2
  uses ayatana).
- **Windows — `fetch-node.mjs` fails:** `EXDEV: cross-device link not
permitted` — temp is `C:\` and the repo is `D:\` on the runner,
  `renameSync` does not work across drives. Changed to `copyFileSync`. Also
  renamed the temp folder from `zaheerai-node-fetch-` to `manzil-node-fetch-`.
- Version 1.0.2 → **1.0.3**, `RELEASES.md` changelog added.
- **Not verified:** new Rust-compile errors may appear after these fixes
  (all three of macOS/Linux/Windows will now reach the Rust build — the first
  time `tray.rs` / single-instance / autostart actually go through the real
  compiler).

---

## 2026-10-05 — v1.0.2: sidebar layout fix, tray i18n, window-show bug, single-instance, autostart, .env

- **Version scheme (the user explicitly corrected it):** I had mistakenly
  jumped a minor version like 1.1.0 / 1.2.0. The user's rule: **start at
  1.0.1, only patch +1 each time** (1.0.2, 1.0.3 ...). It is now **1.0.2**,
  synced in all three places. The `CLAUDE.md` rule is written to match,
  `RELEASES.md` changelog rewritten (v1.0.1 first release, v1.0.2 this one).
- **package.json:** the user's provided file as-is (new deps:
  plugin-autostart, plugin-opener, dotenv-cli devDep; new versions).
  `app:build` = `dotenv -e .env -- tauri build`. Only `version` changed by
  me.
- **Cargo.lock removed** (from zip + repo; added to `src-tauri/.gitignore`) —
  user's instruction. Reason too: after the new deps (autostart, opener,
  single-instance) the old lock was stale and there is no cargo in the
  sandbox to regenerate it. Trade-off: without a committed lockfile for the
  app, CI builds are not reproducible (new transitive versions on every run).
- **identifier = `com.csofts.manzil`** (tauri.conf.json), always this one.
  **Effect:** changing the identifier changes the OS app-data folder —
  saved settings from the `bond.manzil.app` build will not be found by the
  new build.
- **`.env.example`** built from the user's provided reference (Windows path
  example made generic `YourName`). `.env` already gitignored.
- **Sidebar layout (from video reference):** the video was a recording of the
  "Jadoo" app — the real bug was that I had put the collapse button right
  after the nav (in the middle). Now: nav → spacer → `.sidebar-bottom` group
  (mode toggle → status → divider line → collapse button, all at the very
  bottom). When collapsed: mode toggle is 1 button, status is just a dot,
  collapse is just a chevron.
- **Version + line at the top (from screenshot):** in the brand row,
  `v{app_version}` next to the name (monospace, muted), with a
  `border-bottom` line below. Version comes from `runtimeInfo()`
  (Cargo.toml). Hidden when collapsed.
- **Root cause of the window-show bug:** previously `visible: false` +
  JS-side `WindowReveal.tsx` showed the window — any silent failure in JS
  meant the window never appeared. Now Rust `setup()` calls
  `show_main_window()` directly (skipped only on the `--hidden` arg — which
  autostart passes on system boot). `WindowReveal.tsx` deleted.
  `ThemeProvider.ready` flag kept (now unused, comment updated). Trade-off:
  the window may appear before the JS theme loads (a flash of the default
  theme for a moment).
- **Single-instance:** `tauri-plugin-single-instance` (very first plugin) —
  a second launch brings the first instance's window forward via
  `show_main_window`. Previously a second process ran (port clash).
- **Tray i18n (user's "everything in locales" rule):** new
  `src-tauri/src/tray.rs` — 5 locale JSON files embedded via `include_str!`,
  reads `tray.show` / `tray.quit` keys (English fallback), `MenuItem`
  handles in `TrayState`, `set_tray_locale` command. `I18nProvider` calls it
  on initial load + every `setLocale`. No separate Rust translation table.
  Tooltip "Manzil" is a brand name (not translated).
- **Autostart:** `tauri-plugin-autostart` (LaunchAgent, args `--hidden`),
  "Startup" checkbox in Settings, state from the OS (`isEnabled()`), not
  SQLite.
- **Opener:** About/Donate now use `@tauri-apps/plugin-opener`'s `openUrl`.
  `shell:allow-open` permission removed (least privilege);
  `shell:allow-execute` kept for the Node sidecar. `@tauri-apps/plugin-shell`
  JS package is in the user's package.json but no longer imported in JS (the
  Rust-side plugin is still needed for the sidecar).
- **Could NOT verify (no Rust/Windows in the sandbox):** `tray.rs`
  (`MenuItem<Wry>` storage, `set_text`, `include_str!` path
  `../../src/locales`), single-instance closure signature, autostart
  `init(MacosLauncher, Some(vec!["--hidden"]))` signature,
  `opener:default`/`autostart:default` permission names, whether the
  `--hidden` arg is really passed by the autostart plugin, the sidebar's
  actual visual (matched only from the video, never seen on screen). With no
  Cargo.lock the first build needs network.

---

## 2026-10-04 — Version sync rule (standing instruction) + v1.1.0 bump

- **User's standing instruction:** "from now on also update the package
  version in all 3 places — package.json, tauri.conf.json, Cargo.toml" —
  written into `CLAUDE.md` Hard Constraints so future sessions (Claude Code
  or me) don't forget.
- **Version 1.0.0 → 1.1.0 bumped** (all three places + `Cargo.lock`'s own
  entry): so many new features had landed since 1.0.0 (themes, tray, i18n,
  20-model catalog + overrides, real updater, donate/about, sidebar
  collapse) that a minor bump felt more right than a patch (1.0.1).
  `RELEASES.md` v1.1.0 changelog entry added.

---

## 2026-10-03 — Real auto-update, GitHub release workflow, download widget, RELEASES.md

- **tauri.conf.json merge-fix:** user gave a reference file (adapted from the
  Jadoo project) — its JSON was invalid (missing comma between bundle/plugins).
  Fixed and merged: `publisher`/`category` (`"Video"` → `"DeveloperTool"`,
  it was wrong) /`shortDescription`/`longDescription`/`copyright`/
  `createUpdaterArtifacts: true`.
- **Real auto-update wired:** `tauri-plugin-updater` +
  `tauri-plugin-process` (Cargo.toml + main.rs + capabilities
  `updater:default`/`process:allow-restart` + package.json JS packages).
  About page became a full state machine: checking → up-to-date / available
  (version + Download&Install) → installing → installed (Restart now).
  Without Tauri, `pnpm dev` opens the releases page. **CRITICAL:
  `tauri.conf.json`'s `pubkey` is still
  `REPLACE_WITH_YOUR_OWN_GENERATED_PUBLIC_KEY`** — the user's uploaded file
  had the Jadoo project's real pubkey, which was NOT copied (reusing someone
  else's security key is wrong — verification would never match). The user
  must run `pnpm tauri signer generate` himself (full process in
  `RELEASES.md`).
- **`.github/workflows/release.yml`** new — adapted from the reference
  `release.yml` (from Jadoo, which fetched an ffmpeg/ffprobe sidecar):
  removed the ffmpeg part (we don't have it), replaced with `pnpm fetch:node`
  (our own Node-sidecar script) — 4-platform matrix (win/linux/macos
  intel+arm) kept as-is.
- **`download-widget.html`** new — the reference widget (for Jadoo/jadoo.bond)
  adapted to Manzil branding + GitHub `dashingmza/manzil`. It reads the
  latest version + OS-specific download button from the GitHub Releases API
  itself.
- **`RELEASES.md`** new — signing-key setup steps, release-cutting process,
  and v1.0.0 changelog entry.
- **Root `.gitignore`** merged from the user's provided file (`*.tsbuildinfo`,
  `Thumbs.db`, `.env*` added).
- **Honest 3-platform assessment given to the user:** it will work
  architecture-wise on Windows/macOS/Linux (sidecar naming, tray, context
  menu, window config are all cross-platform via Tauri APIs, Windows-only
  manifest code is properly OS-gated) — **but there is no macOS
  code-signing/notarization** (no Apple Developer account provided), so
  Gatekeeper will warn on first open.
- **Could NOT verify:** the updater plugin's full flow (check/download/
  install/relaunch) — no Rust compile happened and no real GitHub release was
  made. It will only be known after the first real release.

---

## 2026-09-30 — Fixed window size, custom Windows manifest, sidebar collapse, active-item accent color

- **donation.ts:** user gave a trimmed list (now only 7 USDT network entries,
  BTC/BNB/ETH/USDC/TRX removed) — replaced as-is.
- **Window is now fixed-size:** `tauri.conf.json` — 1100x910,
  `minWidth`/`minHeight` 1000/910, `resizable: false`, `maximizable: false`,
  and **`visible: false`** (from the user's provided config).
- **`visible: false` side-effect handled:** the window does not show itself
  on launch — otherwise the default (dark+green) theme would flash and then
  the saved theme would load. Fix: `ready` flag in `ThemeProvider` (both
  prefs loaded/failed) + new `WindowReveal.tsx`
  (`@tauri-apps/api/window`'s `getCurrentWindow().show()`, as soon as `ready`
  or on an 800ms fallback timeout). **This could not be verified by
  compiling/running it with the Tauri window-show API.**
- **Windows manifest:** user gave `windows-app-manifest.xml` (Common-Controls
  v6 dependency — for modern themed native controls). `build.rs` rewritten:
  custom manifest embedded via the `MANIFEST:EMBED` linker arg on MSVC
  targets, Tauri's auto-manifest disabled via
  `tauri_build::WindowsAttributes::new_without_app_manifest()`. Icon/version-info
  in the installer is already handled by `tauri_build::build()` itself (from
  `tauri.conf.json` bundle.icon + `Cargo.toml` package fields) — so nothing
  else was written, only `homepage`/`license` added in `Cargo.toml` so the
  installer metadata is complete. **This also could not be verified by
  compiling on Windows/MSVC.**
- **Sidebar active item:** now `background: var(--accent)` +
  `color: var(--on-accent)` — icon (via currentColor) and text both contrast
  with the theme's accent color as requested.
- **Sidebar collapse/expand (new feature, did not exist before):**
  `Sidebar.tsx` collapse button (chevron) added, state persisted in the
  `sidebar_collapsed` pref (reused generic `loadPref`/`savePref`, no new
  schema). When collapsed: icons only (labels hidden), brand only the "M"
  mark, status only a dot. Light/Dark/System toggle becomes **1 cycling
  button** when collapsed (click cycles light→dark→system→light), back to 3
  separate buttons when expanded.
- **Session hiccup:** the sandbox container reset once mid-turn (all work was
  done, before the zip was made) — re-applied all changes on top of the
  previous zip (the 2026-09-26 one) as the base. No data loss, just duplicated
  work.

---

## 2026-09-26 — Hardcoded 20-model catalog, themes, tray, icons, Manzil build names

- **Model catalog now hardcoded (live fetch removed):** `src/lib/models.ts`
  `MODEL_CATALOG` = 20 models (from the user's `models.zip` examples), 1:1
  match with `proxy.js` `MODEL_OVERRIDES` (verified 20/20 by script).
  Removed: `catalog.rs`, `fetch_catalog` command, `reqwest` dependency
  (Cargo.toml + Cargo.lock's self-entry), `useCatalog` hook, db.ts
  catalog-cache functions, Settings "Refresh catalog" button, 5 locale keys
  (refresh, refreshing, liveHint, seedHint, seedSuffix). SQLite `models` table
  migration not edited (never edit an old migration) — the table just stays
  unused. `agentic`/`category` are now set by hand — the old substring
  heuristic had wrongly put `llama-3.1-nemotron-safety-guard` (a classifier)
  into "Recommended for Claude Code".
- **Changes in models.zip:** deepseek is now `deepseek-ai/deepseek-v4.1-flash`
  (was `v4-flash-0731`) and its example is completely plain (no reasoning
  field, max_tokens 262144) — removed the old override entry and added a new
  `mode: "none"` + `maxTokensCeiling: 262144`.
- **Per-model params decision:** `maxTokensCeiling` only given to models
  whose example max_tokens was BIGGER than the global 16384 (deepseek
  262144, ising 32768, nano-omni 65536) — only upward. Small example values
  (512/1024/5) were NOT treated as hard limits (they were just demo defaults,
  no error evidence — the kimi "medium" bug came from exactly that kind of
  unverified guess). Fixed `seed: 0` only for kimi-k3 and gemma-4-31b-it (it
  is in their examples). temperature/top_p/stream pass through from Claude
  Code's request (Claude Code sets them itself) — not forced per model.
- **Donate:** user's real payment details (`donation.ts`) added. 19 crypto
  entries + gumroad/buymeacoffee/paypal.
- **Icons:** replaced from the user's `icons.zip` (real Tauri-generated set).
- **Build artifact names:** Cargo package `zaheerai-proxy` -> `Manzil`
  (Cargo.toml + Cargo.lock) — now `Manzil.exe/.pdb/.d`. SQLite file
  `zaheerai.db` -> `manzil.db`, temp folder `manzil-proxy`, capabilities scope
  update. **Result:** the API key/model saved in the old `zaheerai.db` will
  not be found by the new build (must be entered again).
- **Themes:** 10 accent themes + Light/Dark/System (above the sidebar bottom
  line, with icons). All hardcoded colors in `globals.css` became CSS
  variables (for light mode). Persist: `theme` / `color_mode` keys in the
  settings table (`loadPref/savePref` in db.ts). Default: dark + green (the
  old look).
- **Nav icons:** inline SVG (`Icons.tsx`), no icon library. `navItems.tsx`
  is the single source for both the sidebar and the right-click menu.
- **Right-click:** default browser menu off; custom menu (page links + Copy
  when text is selected). Native menu kept on input/textarea (API key paste).
- **Tray:** `tauri` feature `tray-icon`; window X = hide (proxy keeps
  running); tray left-click = show, menu Show/Quit; only Quit really exits
  (with proxy kill). **Tray menu labels are English-only** (Rust side, no
  i18n).
- **Could NOT verify (no Rust/WebView in the sandbox):** tray code
  (`TrayIconBuilder` API, `show_menu_on_left_click`, `default_window_icon`) —
  the `tray-icon` crate is not in Cargo.lock, cargo will add it on the first
  build (needs network, don't use `--locked`). No visual check of light mode
  - `color-mix()`. New locale strings (mode/themes/contextMenu) are
    LLM-quality. On a second instance launch (while the window is hidden) a
    second tray icon + port conflict may appear — `tauri-plugin-single-instance`
    is a future TODO.

---

## 2026-09-24 (2) — CORRECTION: "capping" design was wrong, moved to fixed per-model values

- **Bug confirmed in production:** the previous entry's ("capped ceiling"
  design) live error — `Unsupported Kimi K3 thinking_effort="medium";
supported values are low, high, and max`. Meaning kimi-k3 does not accept
  "medium" at all. My assumption that all models accept one shared 4-level
  scale (low/medium/high/max) **was wrong** — each model can have its own
  small/different enum; a universal scale does not exist.
- **User's explicit instruction:** "use the code that was given for the
  models, auto-change according to that" — i.e. use only the values in each
  model's own NVIDIA example instead of guessing/assuming.
- **Fix:** removed the whole `cappedEffort()`/`EFFORT_ORDER` scale-comparison
  system. Now each catalogued model gets its **fixed** value
  (`reasoningEffortValue: "max"` for kimi-k3, `"high"` for deepseek,
  hardcoded directly in chat_template_kwargs) — the global
  `REASONING_EFFORT` never reaches these models, no scale comparison
  happens. The global setting only matters for uncatalogued/new models (the
  old default path).
- **Tested:** the same 10-case suite, with 3 global settings (medium, max,
  empty) + 1 uncatalogued-model case — confirmed catalogued models are
  completely unaffected by the global setting and send only their own fixed
  value. All pass.
- **Learning for future models:** never assume a new model's reasoning_effort
  value "will be like the other model's" — always take the exact value from
  its own NVIDIA example, and confirm with a real request if possible (as
  happened with this bug).

---

## 2026-09-24 — Fix: each model uses its own reasoning_effort value (don't blindly apply the global one)

- **Reported issue:** a single global `REASONING_EFFORT` (from config.rs,
  default "medium") was sent as-is to every model — kimi-k3's own example
  has "max", deepseek's example has "high", and many models
  (mistral-nemotron, glm-5.3, gpt-oss-20b, vision models, guard models, etc.)
  don't understand reasoning_effort at all — sending them that field was
  wrong.
- **Fix:** new "capped ceiling" design. Each catalogued reasoning model has
  its own verified ceiling (`reasoningCeiling` or a `cappedEffort()` call
  inside `chatTemplateKwargs()`) — the global `REASONING_EFFORT` can only
  cap it _down_, never up (`cappedEffort()` function, scale: low < medium <
  high < max). 12 non-reasoning models (`mode: "none"`) now get no reasoning
  field at all, not even from the global setting. The old default behavior
  continues for uncatalogued/new models (top-level `reasoning_effort` =
  global value, as in the OpenAI o1/o3 convention).
- **Tested:** against a mock server, 3 global settings ("medium", "max",
  empty) × 3-4 models each — 10 cases total, all pass. Confirmed the capping
  works in the right direction (global never goes above the model's ceiling)
  and none-mode models never get the field.
- **Still a guess:** each model's "ceiling" is taken from a single NVIDIA
  example script — we never found the exact accepted-values set (enum) in any
  model's docs (only content-safety's `request_categories` is docs-verified,
  the rest are example-inferred).

---

## 2026-09-19 — Configurable port, bundled-Node auto-detect, About + Donate pages

- **Port is now configurable:** `config.rs`'s `PORT` const became
  `DEFAULT_PORT` (3456) — only a fallback. The actual port comes from
  `Settings.port` (the `port` key in SQLite), and the Server page builds
  `local_url` from it. The `start_proxy` command now takes a `port: u16`
  param (0/invalid falls back to `DEFAULT_PORT`). `port`/`local_url` removed
  from `RuntimeInfo` — they are per-user settings now, not static config.
- **Bundled Node auto-detect:** new `bundled_node_info` command (replaced the
  old unused `sidecar_available` bool) — computes the expected sidecar
  filename itself per platform (`node-x86_64-pc-windows-msvc.exe` style, in
  sync with `fetch-node.mjs` naming; both places must be kept manually in
  sync if a new platform is added) and checks it with
  `app.shell().sidecar("node").is_ok()`. The Settings page now says itself
  "✓ Bundled Node found" or "missing" — the user doesn't have to hunt for
  anything manually. **Deliberately did not resolve the filesystem** (only
  compile-time OS/ARCH constants) — so the old EISDIR bug from Tauri's
  resource-resolver does not come back.
- **About page** (`/about`): app name/tagline/version (from Cargo.toml via
  `env!("CARGO_PKG_VERSION")`), homepage link, "Check for updates" button.
  **There is no real auto-update** — no signing keys/release feed configured;
  the button just opens `config::UPDATE_CHECK_URL` (currently a placeholder:
  manzil.bond) in the browser. Deliberately did not show a false "up to
  date" message — either build real update-check infra
  (tauri-plugin-updater + signing + release feed), or leave it as a link-out.
- **Donate page** (`/donate`): `src/lib/donation.ts` has crypto addresses
  (USDT-TRC20, USDT-BEP20, BTC, BNB, ETH) and links (Gumroad, Buy Me a
  Coffee, PayPal.me) — **ALL PLACEHOLDERS** (`REPLACE_WITH_...`); the user
  had not given his real values (the screenshot was of another app,
  "Anti-Detect Studio" — using its wallet addresses would be completely
  wrong, donations would have gone to someone else's wallet). While
  placeholders remain, copy/open buttons stay disabled and "Not set up yet"
  shows (`isConfigured()` check). **To tell the user:** he must put his real
  crypto addresses and gumroad/buymeacoffee/paypal.me usernames in
  `src/lib/donation.ts` before deployment.
- 2 new nav items in the sidebar: Donate, About. Keys added in all 5 locale
  files for both pages + port setting + bundled-node status — verified with
  the parity script (missing/extra both 0), and every `t()` call in the code
  verified against the locale files (0 missing, 0 unused).

---

## Preferences (standing rules the user gave)

- _(still empty — add here when the user gives a permanent preference,
  e.g. "always use pnpm", "comments in Roman Urdu")_

## Known constraints (since the start of the project)

- `proxy.js` is zero-dependency — no npm imports. Reason: so `node_modules`
  doesn't end up in the Tauri bundle.
- Settings page is limited to API key + model only — the rest is hardcoded
  in `config.rs`.
- Frontend static export (`output: "export"`) — no SSR, no API routes.
- Model grouping lives only in TS (`models.ts` `groupModels`) — the old Rust
  `catalog.rs` was removed on 2026-09-26, so there is no Rust/TS duplication
  to keep in sync anymore. (Corrected 2026-12-08: the old bullet still
  claimed the duplicate existed.)

## Open TODOs

- API key is still in plain SQLite, not encrypted. If wanted,
  `tauri-plugin-stronghold` would have to be added.
- ESLint config is minimal — the Next 16 flat-config shape of
  `eslint-config-next` was not confirmed (no network/tooling access when it
  was written).
- **Done 2026-12-05 (old bullet removed):** CI now runs `pnpm lint` +
  `pnpm typecheck` + `cargo test` on every push and passed (run 47546400446
  on commit 7bbd21a) — the code has now been through a real typecheck and
  Rust compile, so the old "never passed a real check" note no longer
  applies.

---

## 2026-09-17 — Feature: per-model overrides (7 models) + i18n (5 languages) + Manzil rebrand

- **Per-model overrides (`proxy.js`):** new `MODEL_OVERRIDES` object added
  — for 6 models that need non-standard request fields for reasoning/safety
  (see the observations in the previous `2026-09-16` port-change entry):
  `nvidia/nemotron-3.5-lightning-30b-a3b`,
  `nvidia/nemotron-3-ultra-550b-a55b`,
  `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`,
  `nvidia/nemotron-3.5-content-safety`, `google/diffusiongemma-26b-a4b-it`,
  `deepseek-ai/deepseek-v4-flash-0731`. Default (7th "model" — no entry)
  sends top-level `reasoning_effort` as before. Response side
  (`openaiToAnthropic` + `pipeStream`) now checks both `reasoning_content`
  **and** `reasoning` field names (deepseek sends `reasoning`).
  `nemotron-3.5-content-safety`'s `chat_template_kwargs.request_categories:
"/categories"` was verified by web-searching NVIDIA's official docs — a
  real documented value, not a placeholder.
  **Tested:** 8 cases against a mock NVIDIA server (7 override models + 1
  default) — all pass. Not against the real NVIDIA API (no network then).
- **i18n (5 languages):** `src/locales/{en,ur,de,ar,hi}.json` — whole app
  translated (Server dashboard, Settings, Sidebar, logs, env snippet).
  `src/components/I18nProvider.tsx`: context + `t()` (dot-path lookup) +
  `renderRich()` (`**bold**`/`*italic*`/`` `code` `` markup inside locale
  strings) + `interpolate()` (for inserting JSX-like `<Link>` in the middle
  of a translated sentence). Locale persists as the `locale` key in the
  SQLite `settings` table (kept separate from the Settings type — it is
  AppShell-level global state, not per-page). Takes effect immediately on
  select. Urdu/Arabic RTL — `<html dir>` auto-set, 2 physical CSS border
  properties made logical (`border-inline-*`).
  **Verified:** all 5 locale files have exactly the same keys (checked by
  script), every `t("...")` call in the code matches the locale files.
  **Could not verify:** Urdu/German/Arabic/Hindi translations are
  LLM-quality, not reviewed by a native speaker — should be reviewed before
  production. `.info-box`'s rounded corner will stay physically left even in
  RTL (cosmetic-only, no effect on functionality).
- **Rebrand:** the app is named "Manzil", domain manzil.bond (given by the
  user). `package.json` (`name: "manzil"`), `tauri.conf.json`
  (`productName: "Manzil"`, `identifier: "bond.manzil.app"`, window title),
  Sidebar brand mark "M"/"Manzil", README/CLAUDE.md headers updated.
  **Important:** changing the identifier changed the OS-level data folder
  path (old `com.zaheerahmad.claudeproxy`) — the previously saved API
  key/model will not be found by the new build; it must be entered once more
  in Settings. Cargo internal package name (`zaheerai-proxy`) deliberately
  not changed — only user-facing names (productName/window title) changed;
  users have nothing to do with the Rust crate name.

---

## 2026-09-17 — Port change: 3000 → 3456

- **Change:** `config.rs`'s `PORT` const changed from 3000 to 3456
  (explicitly requested by the user). It is the single source of truth —
  `RuntimeInfo`, `EnvSnippet.tsx`, and the Server dashboard all read it
  dynamically, so no code change was needed anywhere else. `README.md`'s
  example snippet also synced.
- **Confirmed working:** the user said the bundled Node sidecar
  (`src-tauri/binaries/node-x86_64-pc-windows-msvc.exe`) was fetched
  successfully and is in the zip — the previous `fetch:node` fix worked.
- **Pending:** the user will send more NVIDIA model examples in the next
  chat (target 23+ models), then all must be analyzed together to see
  whether proxy.js's translation layer will work 100% with all of them (some
  models' request/response shapes differ from standard — see below). Until
  the full list arrives, no translation-layer change was made — only
  observed.
- **Observations (from this batch's model examples, no action taken yet):**
  - `google/paligemma` uses a different endpoint
    (`https://ai.api.nvidia.com/v1/vlm/...`), not `/v1/chat/completions` —
    our proxy forwards only to one fixed `UPSTREAM_BASE_URL`
    (chat/completions), so it will not work for this model as-is.
  - `deepseek-ai/deepseek-v4-flash-0731` uses
    `chat_template_kwargs: {"thinking":true,"reasoning_effort":"high"}` for
    reasoning — our proxy sends the top-level `reasoning_effort` field, a
    different shape.
  - `meta/llama-guard-4-12b` (safety/moderation model) returns a category
    label in the response instead of normal chat content, and also sends an
    extra `conversation` field in the request which we did not translate.
  - Vision models (`llama-3.2-11b/90b-vision-instruct`,
    `google/gemma-4-31b-it` and similar multimodal ones) already have
    `image_url` content blocks in standard OpenAI shape — the proxy's
    existing image handling looks compatible with all of them (to verify
    later).
  - `mistralai/mistral-nemotron`, `meta/muse-glimmer-30b` use the standard
    OpenAI SDK shape (`openai` package) — no custom fields, most likely to
    work with the proxy.

---

## 2026-09-16 — Bugfix + feature: EISDIR crash → embedded script + bundled Node sidecar

- **Root cause of the user-reported crash:** logs showed `Error: EISDIR:
illegal operation on a directory, lstat 'D:'` on Windows. `start_proxy` was
  using `app.path().resolve("resources/proxy.js", BaseDirectory::Resource)`,
  which resolved to just the drive root (`D:`) in dev mode on this machine —
  a Tauri dev-mode resource resolver quirk, not something we control cleanly.
- **Fix:** `proxy.js` is now embedded in the Rust binary at compile time via
  `include_str!` (`PROXY_SCRIPT` const in `proxy.rs`), written to a temp
  file at runtime (`%TEMP%/zaheerai-proxy/proxy.js`) and that path is used.
  No longer depends on the Tauri resource resolver — identical behavior in
  dev and prod.
- **Feature (user request: "no user should have to install Node"):**
  bundled Node now ships via Tauri's "sidecar" feature.
  - `scripts/fetch-node.mjs` — downloads the pinned version (22.14.0) from
    nodejs.org and stages it at
    `src-tauri/binaries/node-<target-triple>[.exe]`. Manually via
    `pnpm fetch:node`, or automatically via `pnpm app:build`
    (`tauri.conf.json`'s `beforeBundleCommand`).
  - `tauri.conf.json`: added `bundle.externalBin: ["binaries/node"]`,
    removed `bundle.resources` (no longer needed, the script is embedded).
  - `capabilities/default.json`: added `shell:allow-execute` permission
    (sidecar + args) for `binaries/node`.
  - `proxy.rs`: `ProxyState` is now a `RunningProxy` enum (`Sidecar` or
    `System` variant) — both need kill/status handling. `start_proxy` tries
    the sidecar first (if `node_path` is empty), falls back to system Node if
    it fails/is missing. New command: `sidecar_available`.
- **Not verified here:** this sandbox has neither network nor a Windows/Rust
  toolchain — the download+extract flow of `fetch-node.mjs` and
  `tauri_plugin_shell`'s exact sidecar API (`.sidecar()`, `.spawn()` return
  shape, `CommandEvent` variants) were written from documentation only, not
  compile-tested. Small Rust errors from API mismatch may appear on the first
  real build.
- **Decision:** the `node_path` field is now an optional override — leaving
  it empty lets it pick the sidecar (if staged) or system Node (fallback)
  itself. Settings page copy updated.

---

## 2026-09-16 — Bugfix: Rust E0597 (borrow checker) on window close

- **Fix:** `cargo build` was failing (`src\proxy.rs:230`, error E0597,
  "`state` does not live long enough"). Cause: in `kill_if_running()`,
  `state.0.lock().unwrap().take()` — the whole chain in one expression, so
  the `MutexGuard` was an anonymous temporary dropped inside the `if let`
  block, while `state` itself dropped slightly earlier — Rust rejected this
  ordering. Fix: bound the guard to a named variable (`let mut guard = ...`),
  as the other 3 commands in the same file (`proxy_status`, `start_proxy`,
  `stop_proxy`) already did.
- **Learning:** in this repo always bind a Mutex lock to a named `guard`
  variable — never chain `state.0.lock().unwrap().<method>()` on one line,
  especially when the return value depends on `state`.

---

## 2026-09-16 — Bugfix: dev build fail + browser crash

- **Fix:** `cargo build` was failing — `icons/icon.ico` did not exist (only a
  README left saying "generate it yourself", which is not enough for
  `tauri dev`, it looks for it at build time). Generated real icons and put
  them in `src-tauri/icons/` (PNG sizes, valid `.ico`, valid `.icns` —
  generated by code, NVIDIA-green "Z" mark). `pnpm app:icon ./logo.png`
  still works to set your own logo.
- **Fix:** added `isTauri()` guards in `src/lib/tauri.ts` and `src/lib/db.ts`.
  Cause: running plain `pnpm dev` (in the browser, without the Tauri window),
  `window.__TAURI_INTERNALS__` does not exist, and
  `listen()`/`invoke()`/`Database.load()` gave cryptic crashes (`Cannot read
properties of undefined (reading 'transformCallback')`). Now guarded
  everywhere — commands throw a clean error, events silently no-op.
- **Learning:** the correct dev command is `pnpm app:dev` (Tauri window
  opens); `pnpm dev` only runs Next.js alone, where Tauri APIs don't work —
  after this guard `pnpm dev` also shows the UI (without data/commands)
  instead of crashing.

---

## 2026-09-16 — Project's first version

- Built the whole Tauri 2 + Next.js 16 project: `zaheerai-proxy/`.
- Architecture: Next.js static-export frontend + Rust Tauri shell +
  zero-dependency Node proxy (`src-tauri/resources/proxy.js`) that translates
  the Anthropic Messages API to NVIDIA NIM's OpenAI-format API.
- SQLite (`tauri-plugin-sql`) with 3 tables: `settings`, `models` (catalog
  cache), `model_usage`.
- Rust commands: `runtime_info`, `fetch_catalog`, `check_node`,
  `proxy_status`, `start_proxy`, `stop_proxy` (`config.rs`, `catalog.rs`,
  `proxy.rs`, `main.rs`).
- Frontend: `/` (Server dashboard: start/stop, config summary, env snippet,
  live logs) and `/settings` (API key, model picker, node path).
- Decision: proxy translation logic (`proxy.js`) end-to-end tested against a
  mock NVIDIA server (streaming, tool round-trip, error mapping) — all
  passed. That was only in an isolated environment, not against the real
  NVIDIA endpoint.
- Decision: the model "Recommended for Claude Code" group is built by
  tool-calling family pattern-match (Kimi, GLM, Qwen3, Nemotron, DeepSeek,
  Llama 3.1/3.3/4, Mixtral 8x22B, Devstral) — a heuristic, no 100% guarantee.
- In the same commit added `CLAUDE.md`, `AGENT.md`, `SKILLS.md`, this
  `MEMORY.md` so future sessions (Claude Code or any other agent) don't lose
  context.
