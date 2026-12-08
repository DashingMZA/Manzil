# Manzil (NVIDIA NIM -> Claude Code)

A desktop app for running NVIDIA NIM models inside **Claude Code**.

> **For AI agents:** before working in this repo, read `CLAUDE.md`,
> `AGENT.md`, and `SKILLS.md`, and update `MEMORY.md` after every change.
> Those files exist for exactly that purpose.

Claude Code speaks the Anthropic Messages API; NVIDIA speaks the OpenAI Chat
Completions API. A proxy runs in between and translates in both directions —
**including tool calling and streaming**, which Claude Code needs.

---

## Status

- **Current version: v1.0.8** (`package.json`, `src-tauri/tauri.conf.json`,
  and `src-tauri/Cargo.toml` all agree).
- **Model catalog: 13 models**, hardcoded in `src/lib/models.ts` and verified
  1:1 against `MODEL_OVERRIDES` in `src-tauri/resources/proxy.js` (13/13).
  Default model: `moonshotai/kimi-k3.1-pro`.
- **CI:** [GitHub Actions — CI](https://github.com/DashingMZA/Manzil/actions/workflows/ci.yml)
  runs `pnpm lint` + `pnpm typecheck` + `cargo test` in `src-tauri` (with
  `pnpm fetch:node` first, for the bundled Node sidecar). Last verified green
  run: 47546400446 on commit `7bbd21a`.
- **Releases:** pushing a `v*` tag runs `release.yml` and creates a draft
  GitHub Release with a Windows NSIS installer + portable ZIP, plus macOS
  (Apple Silicon + Intel) and Linux builds.

---

## Architecture

```mermaid
flowchart LR
    A["Claude Code"] -->|"Anthropic /v1/messages"| B["Manzil proxy<br/>proxy.js — zero-dependency Node"]
    B -->|"OpenAI /v1/chat/completions"| C["NVIDIA NIM<br/>integrate.api.nvidia.com/v1"]
    C -->|"OpenAI responses"| B
    B -->|"Anthropic responses"| A
```

The proxy is a zero-dependency Node script (`src-tauri/resources/proxy.js`)
embedded in the Rust binary at compile time. The Tauri app spawns it as a
sidecar using a bundled Node binary, so the end user never has to install
Node.

---

## Stack

| Layer    | What                                                                |
| -------- | ------------------------------------------------------------------- |
| Frontend | Next.js 16 (App Router, `output: "export"`), React 19, TypeScript 7 |
| Shell    | Tauri 2 (Rust)                                                      |
| Storage  | SQLite via `tauri-plugin-sql`                                       |
| Proxy    | Zero-dependency Node script (built-in `http` + `fetch`)             |

Next.js runs in static export mode — no Node server, no SSR. Everything is
client components that `invoke` Tauri commands.

> **Two different Nodes — don't confuse them:** `package.json`'s
> `engines.node >=26` is for the **build machine** (where you run
> `pnpm`/Next.js). The Node bundled inside the app (the sidecar, from
> `pnpm fetch:node`) has its own pinned version (`NODE_VERSION` in
> `scripts/fetch-node.mjs`, currently 22.14.0) — it runs on the end user's
> machine and has nothing to do with the one above.

---

## Folder structure

```
Manzil/
├── package.json              pnpm, Node >= 26
├── next.config.ts            output: "export"  (required for Tauri)
├── tsconfig.json             @/* -> src/*
├── eslint.config.mjs
├── RELEASES.md                release process, signing keys setup, changelog
├── download-widget.html       standalone download widget for manzil.bond
├── .github/workflows/release.yml   tag push → 4-platform build + draft release
│
├── scripts/
│   └── fetch-node.mjs        bundled Node download + staging (sidecar)
│
├── src/                      Next.js frontend
│   ├── app/
│   │   ├── layout.tsx        AppShell (sidebar + proxy context)
│   │   ├── globals.css
│   │   ├── page.tsx          /          → Server dashboard
│   │   └── settings/page.tsx /settings  → API key + model
│   │
│   ├── components/
│   │   ├── AppShell.tsx      one shared useProxy instance for the whole app
│   │   ├── Sidebar.tsx
│   │   ├── Field.tsx         Field / Card / Alert
│   │   ├── ModelPicker.tsx   grouped <optgroup> dropdown
│   │   ├── LogConsole.tsx    live logs, level filter, auto-scroll
│   │   ├── StatusPill.tsx
│   │   └── EnvSnippet.tsx    Claude Code env + copy
│   │
│   ├── hooks/
│   │   ├── useSettings.ts    SQLite load/save
│   │   ├── useProxy.ts       start/stop + batched log stream
│   │
│   └── lib/
│       ├── types.ts          mirrors of the Rust structs
│       ├── db.ts             SQLite data layer (with Tauri guard)
│       ├── tauri.ts          typed invoke/listen wrappers (with Tauri guard)
│       ├── models.ts         hardcoded 13-model catalog + grouping
│       └── theme.ts          10 accent themes + light/dark/system
│
└── src-tauri/
    ├── Cargo.toml
    ├── build.rs
    ├── tauri.conf.json        externalBin: binaries/node (sidecar)
    ├── capabilities/default.json
    ├── icons/                 ← generated from code (see README)
    ├── binaries/              ← created by `pnpm fetch:node`, not in git
    ├── resources/proxy.js     zero-dep Node proxy (embedded in the binary)
    └── src/
        ├── main.rs            plugins, SQLite migrations, entry point
        ├── config.rs          ALL HARDCODED VALUES ARE HERE
        ├── proxy.rs           sidecar/system Node spawn + log piping
```

---

## Configurable vs hardcoded

These change from the UI and are saved in SQLite:

1. NVIDIA API key
2. Model (and optional small/background model)
3. Port (default **3456** — `DEFAULT_PORT` in `src-tauri/src/config.rs`;
   used when nothing is saved)

Everything else is hardcoded in `src-tauri/src/config.rs` — upstream URL, max
tokens, reasoning effort, temperature, force-model, debug. To change any of
it, edit that file and rebuild. The Server page shows all of these read-only.

`node_path` is also saved, but normally stays empty — the bundled Node
(sidecar) works on its own, and the Settings page's "Node runtime" card
itself reports whether bundled Node was found (the `bundled_node_info`
command computes the expected filename for the platform). Only fill this
field in when you want to use a specific/different Node version.

---

## Theme, tray and right-click

- **Themes:** Settings → "Color theme" has 10 accent colors (green, blue,
  indigo, purple, pink, red, orange, yellow, teal, cyan). Below the sidebar
  (above the status line) there is a **Light / Dark / System** toggle —
  System follows the OS setting live. Both are saved in SQLite (`theme`,
  `color_mode` keys). All colors live in CSS variables in `globals.css` —
  a new theme is one `:root[data-theme="..."]` line + an entry in
  `theme.ts`.
- **Tray:** pressing the window's X does not quit the app — it goes to the
  tray and the proxy keeps running in the background. Left-click on the tray
  icon = window back, right-click = menu (Show / Quit). Only the tray's
  **Quit** actually exits (the proxy stops then too). The menu labels are in
  the selected language — the Rust side embeds `src/locales/*.json` at
  compile time, and the frontend calls the `set_tray_locale` command as
  soon as the locale changes, so the tray changes immediately too.
- **Window show / single-instance:** on a normal launch the window appears
  immediately from Rust's `setup()` (without waiting for JS to load).
  Opening the app again (icon/shortcut) does not start a second copy — the
  first one's window comes to the front (`tauri-plugin-single-instance`).
- **Launch at startup:** Settings → "Startup" checkbox
  (`tauri-plugin-autostart`). At system boot the app runs with the
  `--hidden` argument and goes straight to the tray; on a manual launch the
  window shows. The checkbox state is read from the actual OS, not SQLite.
- **Right-click menu:** the browser's default menu (Back/Refresh/Inspect...)
  is disabled; in its place the app's page links are shown (and Copy when
  text is selected). The native Cut/Copy/Paste menu remains in input fields.

---

## About and Donate pages

- **`/about`** — app version (from `Cargo.toml`), homepage link, and **real
  auto-update** (`tauri-plugin-updater` + `tauri-plugin-process`). "Check
  for updates" checks GitHub Releases' `latest.json` — not NVIDIA — and if
  an update is found, "Download & Install", then "Restart now" after
  installing. Without Tauri (`pnpm dev`) it just opens the releases page in
  the browser, because the updater plugin only works inside the real app.
  Setup (signing keys, GitHub secrets) is in `RELEASES.md` — **until you
  generate your own keys, the updater will not work** (the security check
  will fail; a wrong/someone-else's key will not verify).

- **`/donate`** — real crypto addresses and links in `src/lib/donation.ts`
  (Gumroad, Buy Me a Coffee, PayPal.me) — provided by the user.

---

## Releasing and the download widget

To release a new version (push a `git tag v1.x.x`) — the full process,
signing keys setup, and changelog are in **`RELEASES.md`**.

`.github/workflows/release.yml` builds Windows/macOS (Intel + Apple
Silicon)/Linux itself on a tag push and creates a draft GitHub Release. The
Node sidecar is fetched per platform by itself (`pnpm fetch:node`).

**A known limitation on macOS:** this workflow has no Apple code-signing /
notarization (that needs an Apple Developer account + certificates, which
were not provided to us). So macOS users will get Gatekeeper's
"unidentified developer" warning the first time they open the app — the
user has to allow it manually from System Settings → Privacy & Security.
This does not break the build, it just adds one extra click.

`download-widget.html` — can be embedded on your own website (manzil.bond);
it detects the latest version from GitHub Releases itself and shows the
right download button for the visitor's OS (no backend needed).

---

## Database

`manzil.db` is created in the app's data dir. Migrations are declared in
`src-tauri/src/main.rs` and run automatically at startup.

```sql
settings(key, value, updated_at)              -- api_key, model, small_model, node_path
models(id, category, agentic, fetched_at)     -- cached NVIDIA catalog
model_usage(model_id, uses, last_used)        -- recently used
```

Benefit of the catalog cache: the models list is available as soon as the
app reopens, even with no internet.

**The API key is in plain text** (inside the SQLite file, behind OS file
permissions). For an OS keychain, `tauri-plugin-stronghold` would need to
be added.

---

## Node — bundled, the end user doesn't install it

A portable copy of Node is bundled inside the app (Tauri's "sidecar"
feature), so anyone you give this app to **does not need to install Node
themselves**. `proxy.js` itself is also embedded in the Rust binary at
compile time (`include_str!`) — no separate file needs resolving.

Before building, Node must be staged **once**:

```bash
pnpm fetch:node
```

This downloads the official Node build for the current OS/arch
(nodejs.org) and places it at `src-tauri/binaries/node-<target-triple>` —
per Tauri's sidecar naming convention. `pnpm app:build` runs this itself
(`beforeBundleCommand` in `tauri.conf.json`), so normally there is no need
to run it manually — but if the build machine has no network, run it in
advance.

**Dev mode (`pnpm app:dev`) also runs without the sidecar** — if
`fetch:node` hasn't been run, the app falls back to the `node` on the
system PATH (Node 20+ must be on the machine). You can confirm with the
"Check" button on the Settings page.

The script picks its target from the **build target**, not the host machine:
the `--target <triple>` argument, or the `TARGET_TRIPLE` env var, or (in
Tauri hooks) `TAURI_ENV_TARGET_TRIPLE`; if none is given, the host machine.
This is how an Intel build can be made on an Apple Silicon Mac:
`TARGET_TRIPLE=x86_64-apple-darwin pnpm fetch:node` (the `release.yml`
matrix target passes exactly this in GitHub Actions). Real
cross-compilation like Windows → Mac is not supported. To add a new
platform, add an entry to `PLATFORM_MAP` in `scripts/fetch-node.mjs`.

---

## Setup

```bash
# Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Tauri system deps — for your OS, see https://tauri.app/start/prerequisites/
# Ubuntu/Debian:
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev

# Project
pnpm install
pnpm app:icon ./logo.png      # REQUIRED — any square PNG 512px+
pnpm fetch:node               # Stage Node (for end-user distribution)

pnpm app:dev                  # development (uses system Node if no sidecar)
pnpm app:build                # installer (dmg / msi / AppImage / deb) — Node bundled
```

---

## Usage

1. **Settings** → enter the API key ([build.nvidia.com](https://build.nvidia.com) →
   Account → API Keys)
2. Pick a model from the dropdown (13 verified models, all hardcoded) → **Save**
3. **Server** → Start proxy
4. Copy the snippet, paste it in a terminal, run `claude`

```bash
export ANTHROPIC_BASE_URL="http://127.0.0.1:3456"
export ANTHROPIC_AUTH_TOKEN="local"
export ANTHROPIC_API_KEY=""
export API_TIMEOUT_MS=600000
claude
```

To make it permanent, put it in the `env` block of `~/.claude/settings.json`.

---

## Choosing a model — the real rule

A model must support **function / tool calling**. This is not optional:
every job Claude Code does — file read, file edit, bash — is a tool call.
Without tool calling, a model will only talk, not do anything.

**The model list is now hardcoded — there is no live NVIDIA fetch.**
`src/lib/models.ts` has exactly 13 models, each verified against NVIDIA's
own code example (1:1 match with `proxy.js`'s `MODEL_OVERRIDES`). Each
model's `agentic` flag is set by hand (no pattern-matching heuristic). Last
verified 2026-12-08: all 13 models are still live on
`integrate.api.nvidia.com/v1/models` (32 models total); originally verified
2026-12-05 against `build.nvidia.com/models` + `/v1/models`. On 2026-12-08
the three safety classifiers were removed from the catalog, leaving 13 (the
catalog had 16 models at v1.0.9).

- **Recommended for Claude Code** (agentic) — kimi-k3.1-pro, glm-5.3-flash,
  nemotron-3-ultra, nemotron-3.5-lightning, nemotron-3.5-super-vl,
  nemotron-3-nano-omni-reasoning, mistral-large-4, minimax-m3.1-flash,
  step-5-preview, inkling-2-small, poolside laguna-xs-2.1
- **Not recommended for agentic work** — nemotron-3.5-bolt-e4b (a small
  helper model, 4B effective, 66K context) and ising-calibration-1.5-31b
  (a vision/calibration model)

`google/paligemma` and `nvidia/kumo-relational` are deliberately not in the
list — neither uses `/v1/chat/completions` at all, so they cannot work
through this proxy. The safety classifiers
(nemotron-3.5-content-safety, llama-3.1-nemotron-safety-guard-8b-v3,
llama-3.1-nemoguard-8b-topic-control), cosmos3-nano, and the
embeddings/ASR/image/biology models are likewise deliberately excluded.

To add a new model, see "Adding a new model" in `SKILLS.md`.

---

## Model catalog

All 13 models, from `src/lib/models.ts` (verified 1:1 against
`MODEL_OVERRIDES` in `src-tauri/resources/proxy.js`).

| id                                            | category            | agentic | notes                                                                       |
| --------------------------------------------- | ------------------- | ------- | --------------------------------------------------------------------------- |
| moonshotai/kimi-k3.1-pro                      | Text / General      | true    | Default model; plain NVIDIA example, no reasoning fields (mode: none)       |
| mistralai/mistral-large-4-1t-a52b             | Reasoning           | true    | Plain example, no reasoning fields (mode: none)                             |
| minimaxai/minimax-m3.1-flash                  | Coding              | true    | Plain example (mode: none)                                                  |
| stepfun-ai/step-5-preview                     | Reasoning           | true    | Plain example (mode: none)                                                  |
| thinkingmachines/inkling-2-small              | Reasoning           | true    | Plain example (mode: none)                                                  |
| z-ai/glm-5.3-flash                            | Text / General      | true    | Plain example (mode: none)                                                  |
| poolside/laguna-xs-2.1                        | Coding              | true    | Plain example (mode: none)                                                  |
| nvidia/nemotron-3-ultra-550b-a55b             | Reasoning           | true    | `enable_thinking` via `chat_template_kwargs`                                |
| nvidia/nemotron-3.5-lightning-30b-a3b         | Reasoning           | true    | `reasoning_budget` + `enable_thinking`                                      |
| nvidia/nemotron-3.5-super-vl-120b-a12b        | Vision / Multimodal | true    | `enable_thinking` via `chat_template_kwargs`                                |
| nvidia/nemotron-3-nano-omni-30b-a3b-reasoning | Vision / Multimodal | true    | `reasoning_budget`; `max_tokens` ceiling 65536                              |
| nvidia/nemotron-3.5-bolt-e4b                  | Text / General      | false   | Helper model, not "Recommended" for Claude Code (4B effective, 66K context) |
| nvidia/ising-calibration-1.5-31b              | Vision / Multimodal | false   | `max_tokens` ceiling 32768                                                  |

---

## What the proxy translates

**Anthropic → OpenAI**

- `system` (string or blocks array, including `cache_control`) → `system` message
- `tool_use` blocks → `tool_calls`
- `tool_result` blocks → `role: "tool"` messages, in the correct order
- `image` blocks (base64/url) → `image_url` parts
- `tools[].input_schema` → `function.parameters`; `$schema` and
  `additionalProperties` stripped (NVIDIA rejects them)
- Anthropic's server-side tools (`web_search_*`) dropped
- `thinking` blocks dropped
- `max_tokens` clamped

**OpenAI → Anthropic**

- `tool_calls` → `tool_use` blocks + `stop_reason: "tool_use"`
- `finish_reason` → `stop_reason`
- Streaming: `message_start` → `content_block_start/delta/stop` →
  `message_delta` → `message_stop`, with a `ping` every 15s

Text streams live. Tool arguments are buffered and sent at the end as one
complete block — some models chunk tool-call JSON in a broken way. If parsing
fails, `{}` is sent and a `WARN` is logged, so Claude Code doesn't crash.

### Per-model overrides (reasoning / extra fields)

Some NVIDIA models need non-standard request fields to enable "thinking mode"
or other features — there is no single standard convention. And even the
models that understand top-level `reasoning_effort` don't all accept one
shared enum — kimi-k3 only accepts `low`/`high`/`max` (sending `medium`
gives NVIDIA `400`, confirmed in production), while deepseek's example uses
`high`. There is no universal scale to assume.

`proxy.js`'s `MODEL_OVERRIDES` object has all 13 models catalogued:

- **4 models** need a non-standard shape (`chat_template_kwargs`,
  `reasoning_budget`, or both) — `nemotron-3.5-lightning`, `nemotron-3-ultra`,
  `nemotron-3.5-super-vl`, `nemotron-3-nano-omni-reasoning`.
- **9 models** don't support reasoning at all (`mode: "none"`) — they get
  no reasoning field, whatever the global setting is (`kimi-k3.1-pro`,
  `glm-5.3-flash`, `laguna-xs-2.1`, `mistral-large-4`,
  `minimax-m3.1-flash`, `step-5-preview`, `inkling-2-small`,
  `nemotron-3.5-bolt-e4b`, `ising-calibration`).

The request shape for these 13 models is **hardcoded/fixed** — exactly as
in NVIDIA's own working example. The global `REASONING_EFFORT`
(config.rs) never reaches these models — no cap, no scale comparison,
nothing. The global setting only matters for **uncatalogued (new) models**,
where we have no model-specific verified value (old default: top-level
`reasoning_effort` = global value).

To add a model of this kind, add an entry to `MODEL_OVERRIDES` (see
`SKILLS.md`) — **take the exact value from NVIDIA's own example, never
guess from another model** (the kimi-k3 bug came from exactly that guess).
There is no need to touch the translation logic (`anthropicToOpenAI`).

The proxy can also run standalone (`proxy.js` source is in
`src-tauri/resources/proxy.js` — at app runtime it is copied to a temp file
and run with the bundled or system Node):

```bash
UPSTREAM_API_KEY=nvapi-xxx DEFAULT_MODEL=moonshotai/kimi-k3.1-pro \
  node src-tauri/resources/proxy.js
```

---

## Language (i18n)

The UI is available in 5 languages: English, Urdu, German, Arabic, Hindi
(`src/locales/{en,ur,de,ar,hi}.json`). Selecting one on the Settings page
activates it **immediately** and saves it in SQLite (the `locale` key in
the `settings` table) — the same language loads next time the app opens.
Urdu and Arabic render right-to-left (`<html dir="rtl">` is set
automatically).

How to add new UI text or a new language is in `SKILLS.md`. Every locale
file must have exactly the same keys — `en.json` is the source of truth.

---

## Troubleshooting

| Problem                               | Look at                                                                                                                                             |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node didn't start` (system fallback) | Run `pnpm fetch:node` so bundled Node is used, or install Node 20+, or give a path via Settings → Browse                                            |
| Sidecar spawn error / permission      | Check the `binaries/node` entry of `shell:allow-execute` in `src-tauri/capabilities/default.json` — https://tauri.app/develop/sidecar/              |
| Port already in use                   | Change `PORT` in `config.rs` and rebuild                                                                                                            |
| `401` from Claude Code                | You forgot to set `ANTHROPIC_API_KEY=""`                                                                                                            |
| `400` from NVIDIA                     | Set `DEBUG_LOGS = true` in `config.rs` and rebuild; the payload will be logged                                                                      |
| Tools not being used                  | Look for `tools=N` in the logs. `tools=0` = Claude Code isn't sending any; `N>0` and still nothing = the model doesn't support tool calling         |
| Broken tool args                      | Normal on some models. The proxy sends `{}` and logs a `WARN`. Try another model                                                                    |
| `fetch-node.mjs` fails (`tar` error)  | Windows only has built-in `tar` in 1803+. Manually extract the archive and place `node.exe` at `src-tauri/binaries/node-x86_64-pc-windows-msvc.exe` |
