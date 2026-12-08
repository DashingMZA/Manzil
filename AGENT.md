# AGENT.md

Generic agent instructions — Claude Code, Cursor, Windsurf, or any AI
coding tool that reads this repo should follow them. `CLAUDE.md` points to
this file and adds a Claude-specific memory rule.

## Naming and placement rules

| What                     | Where                       | Naming                                              |
| ------------------------ | --------------------------- | --------------------------------------------------- |
| New page (route)         | `src/app/<route>/page.tsx`  | kebab-case folder                                   |
| Shared UI piece          | `src/components/<Name>.tsx` | PascalCase                                          |
| Stateful logic (React)   | `src/hooks/use<Name>.ts`    | camelCase, `use` prefix                             |
| Pure helper / data layer | `src/lib/<name>.ts`         | camelCase                                           |
| Shared TS types          | `src/lib/types.ts`          | mixed in, do not split                              |
| Rust command             | `src-tauri/src/<module>.rs` | group by module, do not put everything in `main.rs` |
| Hardcoded runtime config | `src-tauri/src/config.rs`   | only here, nowhere else                             |

Before creating a new module, check whether an existing file can accommodate
it — do not create files needlessly.

## Rust conventions

- Every `#[tauri::command]` stays in its own module (`proxy.rs`,
  `config.rs`, etc.); `main.rs` is only for registration and wiring.
- Errors are always `Result<T, String>` — message user-facing and in a
  Roman Urdu/English mix (as in the comments), so it can be shown directly
  in the UI.
- If spawning any new external process, follow the pattern in `proxy.rs`:
  pipe stdout/stderr on separate threads, send events with
  `AppHandle::emit`, kill the process on window-destroy.
- Need a new SQLite table? Add a new `Migration { version: N, ... }` in
  `main.rs`'s `migrations()` — never edit old migrations, always move
  forward with a new version number.

## Frontend conventions

- Only client components (`"use client"`) because static export has no SSR.
  Server components bring no benefit, so do not try to add them.
- Do not call Tauri commands directly in components with `invoke()` — add
  a typed wrapper in `src/lib/tauri.ts`, then import from there.
- Do not query SQLite directly from components — add a function in
  `src/lib/db.ts`.
- Need new global state? First check whether the Context pattern in
  `AppShell.tsx` is enough; do not add a new state library.
- Styling: plain CSS (`globals.css`), utility classes already defined
  (`.card`, `.field`, `.btn`, `.pill`, etc.) — reuse them; do not introduce
  a new CSS system (Tailwind, styled-components).

## Testing / validation (no test runner)

This repo has no automated test suite. How to verify changes:

1. `pnpm typecheck` — TypeScript errors
2. `pnpm lint` — ESLint
3. Rust: `cd src-tauri && cargo check`
4. If `proxy.js` translation logic changed, manually test against a mock
   upstream (see README.md's "What the proxy translates" section) —
   request/response shape breakage is silent, it gives no warning.

## What NOT to do

- Do not add any npm dependency to `proxy.js` (zero-dependency
  constraint — see `CLAUDE.md`).
- Do not add a new configurable field on the Settings page unless explicitly
  asked — the architecture is built around "only API key + model".
- Do not remove `output: "export"` from `next.config.ts`.
- Do not edit old SQLite migrations — add a new version.
