# Releases

This file is for two things: **how to make a release** (process), and
**what has been released so far** (changelog).

---

## First-time setup (only once)

Auto-update only works if you have your own, real signing keys — a key
copied from another project will not work (verification will fail).

### 1. Generate a signing keypair

```bash
pnpm tauri signer generate -w ~/.tauri/manzil.key
```

This gives you two things:

- **Private key** (in the file `~/.tauri/manzil.key`) — **never share it
  with anyone**, and never commit it to GitHub.
- **Public key** — printed in the terminal; copy it.

### 2. Put the public key in `tauri.conf.json`

`src-tauri/tauri.conf.json` must contain your real public key in
`plugins.updater.pubkey`, not a placeholder like `REPLACE_WITH_...` (the
real key is set now). Committing the public key is fine — that is why it
is "public". If you ever change the key, auto-update will stop working for
users of older releases (they verify against the old key).

### 3. Set the GitHub repo secrets

Repo → Settings → Secrets and variables → Actions → "New repository secret":

| Secret name                          | Value                                               |
| ------------------------------------ | --------------------------------------------------- |
| `TAURI_SIGNING_PRIVATE_KEY`          | The full contents of the `~/.tauri/manzil.key` file |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | The password given when the key was generated       |

### 4. Confirm the GitHub owner/repo

The same GitHub `owner/repo` must appear in these 3 places:

- `src-tauri/tauri.conf.json` → `plugins.updater.endpoints`
- `download-widget.html` → `GITHUB_OWNER` / `GITHUB_REPO`
- `src-tauri/src/config.rs` → `UPDATE_CHECK_URL` (only for the fallback link)

They are currently set to `dashingmza/manzil` — if that is not correct,
change it in all three places.

---

## How to make a new release

```bash
# 1. Bump the version by 1 (1.0.8 -> 1.0.9) — EXACTLY the same in ALL THREE places:
#    - package.json                 "version"
#    - src-tauri/Cargo.toml         [package] version
#    - src-tauri/tauri.conf.json    "version"
#    Cargo.lock is not committed (gitignored) — cargo generates it itself.

# 2. Commit + tag + push (tag = the same version, with "v" in front)
git add -A
git commit -m "Release v1.0.9"
git tag v1.0.9
git push origin main --tags
```

### Local build (building the installer on your own machine)

```bash
cp .env.example .env     # then put your signing key path in .env
pnpm app:build           # dotenv-cli loads .env, then runs tauri build
```

`.env` is never committed. GitHub Actions does not use `.env` — it takes
the keys from the repo Secrets.

As soon as the tag is pushed, `.github/workflows/release.yml` runs on its
own: Windows + macOS (Intel and Apple Silicon) + Linux — four builds in
parallel, each fetching its own bundled Node
(`scripts/fetch-node.mjs`), then a **draft** GitHub Release is created with
all installers + `latest.json` (the updater manifest).

**It is a draft — you publish it yourself.** Go to the Releases tab on
GitHub, write/check the release notes, then press "Publish release". As
soon as it is published:

- The website with `download-widget.html` will immediately show the new version
- "Check for updates" inside the app (About page) will detect this release

---

## Release history

**Current version: 1.0.8** — in `package.json`, `src-tauri/tauri.conf.json`
and `src-tauri/Cargo.toml` (all three agree).

**No release has been published yet.** There are no git tags in this repo,
so the tag-driven release workflow (`.github/workflows/release.yml`) has
never run. The first release will be created when a tag starting with `v`
(e.g. `v1.0.8`) is pushed.

Version numbering: **sequential patch bumps** — 1.0.1, 1.0.2, 1.0.3 ... On
every release, keep the version exactly the same in all three files
(`package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`) and
bump it by 1.

The table below is built only from the verifiable git history (21 commits,
2026-12-05 to 2026-12-08; `git log --format='%h %ad %s' --date=short`).
Nothing here is a published release — these are the commits that make up
the current, untagged state.

| Date       | Version / commit                                      | What changed                                                                                                                                                                |
| ---------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-05 | `a106e44`                                             | Merge Dependabot PR #9 (minimatch 11.0.10)                                                                                                                                  |
| 2026-12-05 | `96d9b9a` (prepared as v1.0.9)                        | NVIDIA model catalog refresh: 20 → 16 models; default model `moonshotai/kimi-k3` → `moonshotai/kimi-k3.1-pro`                                                               |
| 2026-12-05 | `a8f701f`, `99f5732`, `c628de2`, `0b13a37`, `46c366c` | Locale updates (en, ur, hi, de, ar)                                                                                                                                         |
| 2026-12-05 | `18af1e6`, `92478f6`, `496dff4`, `7bbd21a`            | CI fixes: run `lint` + `typecheck` instead of the missing `test:unit`; fetch the Node sidecar before `cargo test`. CI verified green (run 47546400446, on commit `7bbd21a`) |
| 2026-12-08 | `4dfba70`, `08d4375`                                  | Removed unused safety-classifier model configuration; model catalog 16 → **13 models**                                                                                      |
| 2026-12-08 | `9b69083`, `6256ac6`, `5e1d261`, `6050e28`            | Version set to **1.0.8** (downgraded from 1.0.9) in `package.json`, `Cargo.toml` and `tauri.conf.json`                                                                      |
| 2026-12-08 | `bb4a672`                                             | `RELEASES.md` update (current tip)                                                                                                                                          |

### 2026-12-05 — model catalog refresh (commit `96d9b9a`, prepared as v1.0.9)

- **Model catalog refresh (NVIDIA, verified 2026-12-05):** checked
  `build.nvidia.com/models` (93 models) + `integrate.api.nvidia.com/v1/models`
  (31 models) + the official code example for every new model, then updated
  the catalog **20 → 16 models** (`src/lib/models.ts` and the
  `MODEL_OVERRIDES` in `proxy.js` matched 16/16, verified by script + a
  proxy boot test)
- **12 models removed from NVIDIA — removed:** `kimi-k3`, `deepseek-v4.1-flash`,
  `glm-5.3`, `nemotron-3-super-120b-a12b`, `gpt-oss-20b`, `mistral-nemotron`,
  `muse-glimmer-30b`, `gemma-4-31b-it`, `llama-3.2-11b/90b-vision`,
  `diffusiongemma-26b-a4b-it`, `llama-guard-4-12b`
- **8 new models added:** `kimi-k3.1-pro` (new default model),
  `mistral-large-4-1t-a52b`, `minimax-m3.1-flash`, `step-5-preview`,
  `inkling-2-small`, `nemotron-3.5-bolt-e4b`, `nemotron-3.5-super-vl-120b-a12b`
  (ultra-like `enable_thinking`), `llama-3.1-nemoguard-8b-topic-control`
  (safety). Kimi K3's `reasoning_effort: "max"` + `seed: 0` values were NOT
  carried over to K3.1 Pro — its NVIDIA example is plain, and guessing is
  the same bug that happened with Kimi K3
- **Default model changed:** `moonshotai/kimi-k3` → `moonshotai/kimi-k3.1-pro`
  (`proxy.js` `DEFAULT_MODEL`; `FORCE_DEFAULT_MODEL=true`, so the old
  default would fail every request). **Note:** users whose SQLite database
  has an old model saved (`kimi-k3` or any other removed model) must pick a
  model again in Settings
- The README's model list / overrides section was also synced to the
  16-model catalog

### 2026-12-08 — catalog trimmed to 13 models, version back to 1.0.8

- The unused safety-classifier model configuration was removed
  (`4dfba70`, `08d4375`), bringing the catalog from 16 down to
  **13 models**. The three removed classifiers are
  `nemotron-3.5-content-safety`, `llama-3.1-nemotron-safety-guard-8b-v3`,
  and `llama-3.1-nemoguard-8b-topic-control`. The default model is still
  `moonshotai/kimi-k3.1-pro`.
- The version was downgraded from 1.0.9 to **1.0.8** (`6256ac6`) and synced
  across `package.json`, `Cargo.toml` and `tauri.conf.json`.

---

## Earlier versions — unverified

The entries below (v1.0.1 – v1.0.6) were carried over from an earlier draft
of this file. **They are unverified: no git tag and no commit in this
repo's history backs them** (the history starts 2026-12-05; there are no
tags at all). They are kept here so the work they describe is not lost, but
do not treat them as confirmed release notes until a tag or commit
confirms them.

### v1.0.6 — 2026 (unverified)

- **macOS Intel (`x86_64-apple-darwin`) build fix:** `build.rs` would stop
  ("resource path `binaries/node-x86_64-apple-darwin` doesn't exist").
  Cause: `fetch-node.mjs` picked the target from the host machine, and
  GitHub's `macos-latest` runner is Apple Silicon — so the Intel leg was
  also getting the arm64 Node. The script now picks from the build target
  (`--target`, `TARGET_TRIPLE`, `TAURI_ENV_TARGET_TRIPLE`), and
  `release.yml` passes the matrix target
- `package.json`, `tauri.conf.json`, `release.yml` taken from your edited
  versions (new dependency versions, the real updater pubkey, publisher
  `cSofts`, the workflow's `contents: write` permission)

### v1.0.5 — 2026 (unverified)

- **The real fix for the crate/npm version mismatch:** last time,
  `~2.4`/`~2.6` were pinned by hand in Cargo.toml — the wrong approach,
  because the NPM side floats on its own with `^` (`plugin-fs` 2.7.0
  arrived in your lockfile). Now `scripts/sync-tauri-versions.mjs` sets
  Cargo.toml's Tauri crates itself to the versions ACTUALLY installed in
  `node_modules` (`~MAJOR.MINOR`). `pnpm app:dev` / `pnpm app:build` run it
  themselves, there is a separate step in CI, or run `pnpm sync:tauri` by hand
- The hand-pinned comments were removed from Cargo.toml

### v1.0.4 — 2026 (unverified)

- **CI (all three platforms):** `tauri build` stopped on version mismatches
  between Rust crates and NPM packages (`tauri-plugin-shell` crate 2.5.0 vs
  npm 2.4.0, `tauri-plugin-fs` crate 2.7.0 vs npm 2.6.0). Both crates were
  pinned in `Cargo.toml` to NPM's minor (`~2.4`, `~2.6`)
- **Windows local build:** `fetch-node.mjs` now uses the system's bsdtar
  (`System32\tar.exe`) — Git's GNU tar treated `C:\...` as a remote host
  ("Cannot connect to C: resolve failed") and could not extract `.zip`
  either. A PowerShell `Expand-Archive` fallback also exists
- The old `pnpm-lock.yaml` was removed from the zip (it did not match your
  `package.json`) — keep your own lockfile in the repo

### v1.0.3 — 2026 (unverified)

GitHub Actions release build failures fixed on all three platforms:

- **macOS:** TypeScript error in `Sidebar.tsx` (`noUncheckedIndexedAccess`
  meant an array index could be `undefined`) — fallback added
- **Linux:** `libappindicator3-dev` removed from the workflow's apt list —
  it conflicts with `libayatana-appindicator3-dev` (Tauri 2 uses the ayatana one)
- **Windows:** `renameSync` in `scripts/fetch-node.mjs` failed with `EXDEV`
  across drives (temp `C:` vs repo `D:`) — now `copyFileSync`

### v1.0.2 — 2026 (unverified)

- The window now always appears immediately on launch (shown from the Rust
  side in `setup()`) — before, it sometimes went only to the tray
- Single-instance: opening the app again (icon/shortcut click) does not start
  a new copy; the first window comes to the front
- Tray menu ("Show/Quit") is now in the selected language and changes as
  soon as the language changes (from the locale files, no hardcoded text)
- "Launch at startup" toggle (Settings) — starts quietly in the tray on
  system boot
- Sidebar layout fixed: at the bottom, mode toggle → status → line →
  collapse button; at the top, the app version + line
- Links now open with `tauri-plugin-opener`
- Local `pnpm app:build` now takes signing keys from `.env`
  (see `.env.example`)
- Bundle identifier: `com.csofts.manzil`

### v1.0.1 — 2026 (unverified)

First release.

- Local proxy for running Claude Code with NVIDIA NIM models
  (Anthropic Messages API ↔ NVIDIA OpenAI-compatible API translation)
- 20 verified models (hardcoded catalog, per-model reasoning/token overrides)
- Bundled Node sidecar — the end user does not need to install Node
- 5 languages (English, Urdu, German, Arabic, Hindi) + RTL support
- 10 accent color themes + Light/Dark/System
- Collapsible sidebar, system tray (minimize instead of quit), custom
  right-click menu
- Real auto-update (`tauri-plugin-updater`), About + Donate pages
- GitHub Actions release workflow, `download-widget.html`
- Fixed window size (1100x910, non-resizable), custom Windows manifest
