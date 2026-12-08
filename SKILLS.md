# SKILLS.md

Step-by-step patterns for the recurring jobs in this repo. Before starting
a new job, check whether a matching skill exists here — if one does, follow
it; do not invent a new approach.

At the end of every skill there is a "Memory" line — it reminds you what to
write in `MEMORY.md` when you use that skill.

## Skills at a glance

| Skill                                                        | What it covers                                                                                   |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Add a new Tauri command                                      | Rust command → `invoke_handler` → typed `tauri.ts` wrapper                                       |
| Add a new SQLite table / column                              | New migration (never edit an old one) → types → `db.ts`                                          |
| Add a new settings-page field                                | Only when the user explicitly asked; types → `KEYS` map → UI → proxy param                       |
| Handle a new Anthropic↔OpenAI translation case in `proxy.js` | Request + both response paths (streaming and non-streaming)                                      |
| Add a new model (`models.ts` + `proxy.js` — BOTH)            | Two files, ids must match exactly; values only from NVIDIA's own example                         |
| Add a new theme                                              | CSS variables → `theme.ts` → all 5 locale files                                                  |
| Add / change UI text (i18n)                                  | `en.json` first, then the other 4 locales in lockstep; `t()`, `renderRich`, `interpolate`, `fmt` |
| Add a new model to the overrides table (`proxy.js`)          | Per-model reasoning config; never guess one model's values from another's                        |
| Generate icons (before a build)                              | `pnpm app:icon` from a square PNG                                                                |

---

## Skill: Add a new Tauri command

1. Write the function in the module it relates to (`proxy.rs`, `config.rs`,
   or create a new module if no existing one fits).
2. Add the `#[tauri::command]` attribute and return `Result<T, String>`.
3. Add it to the `invoke_handler(tauri::generate_handler![...])` list in
   `main.rs`.
4. Add a typed wrapper in `src/lib/tauri.ts`:
   ```ts
   export const myCommand = (args: X) => invoke<Y>("my_command", args);
   ```
5. If a new permission is needed (fs, dialog, etc.), add it in
   `src-tauri/capabilities/default.json`.
6. In a component, do not call `invoke` directly — call it through the
   `tauri.ts` wrapper.

**Memory:** the new command's name, which file it is in, what it does.

---

## Skill: Add a new SQLite table / column

1. In the `migrations()` function in `main.rs`, add a **new** `Migration`
   entry and bump the `version` by one. Never edit an old migration.
2. Add/update the matching TS interface in `src/lib/types.ts`.
3. Write load/save functions in `src/lib/db.ts` — do not query directly
   from a component.
4. If the setting is user-facing, add it to the `Settings` interface and
   the `KEYS` map in `useSettings.ts`.

**Memory:** the new table/column, its purpose, the migration version number.

---

## Skill: Add a new settings-page field

First confirm the user explicitly asked for it — the rule in `CLAUDE.md`
is that settings stay limited to API key + model only.

1. Add the field to the `Settings` interface (`src/lib/types.ts`).
2. Add the DB key to the `KEYS` map in `useSettings.ts`.
3. Add the UI in `settings/page.tsx` with the `<Field>` component.
4. If the proxy needs this value, add a parameter to the `start_proxy`
   command in `proxy.rs` and pass it in the `.env()` call.

**Memory:** the new field, what it is for, when the user asked for it.

---

## Skill: Handle a new Anthropic↔OpenAI translation case in `proxy.js`

`proxy.js` is zero-dependency — do not add any import. It is embedded in
the Rust binary via `include_str!` (`proxy.rs`) — after editing the file a
Rust rebuild is required; just saving the `.js` file is not enough (there
is no hot reload).

1. Request side: add the new block-type case in the `anthropicToOpenAI()`
   function.
2. Response side: update **both** `openaiToAnthropic()` (non-streaming) and
   `pipeStream()` (streaming) — their logic is duplicated, and forgetting
   one creates a bug.
3. Test manually against a mock upstream server (see the test pattern in
   the README) — this is the most common place where silent breakage happens.

**Memory:** which new case, what edge case triggers it, how it was tested.

---

## Skill: Add a new model (`models.ts` + `proxy.js` — BOTH)

The model catalog is hardcoded, not live-fetched. A new model is added in
**two places**, and the ids in both must match exactly:

1. An entry in `MODEL_OVERRIDES` in `src-tauri/resources/proxy.js`
   (request shape / reasoning fields / `maxTokensCeiling` / `seed`) — see
   the "Model overrides table" skill. Take values only from NVIDIA's own
   working example.
2. An entry in `MODEL_CATALOG` in `src/lib/models.ts`: set `category` and
   `agentic` **by hand**. `agentic: true` only when the model supports tool
   calling (safety classifiers / vision-only models are `false`).
3. Verify the match: diff the ids from both files (in a previous session a
   small node script checked a 20/20 match).

Do not add models that do not use `/v1/chat/completions` at all (such as
paligemma, kumo-relational) — they will not work through the proxy.

**Memory:** the new model id, the reason for agentic true/false, the
example's source.

---

## Skill: Add a new theme

1. In `src/app/globals.css`, add a
   `:root[data-theme="name"] { --accent; --accent-hover; --on-accent }`
   line (`--on-accent` = the color of text on top of the accent — dark on a
   bright accent, white on a deep accent).
2. Add `{ id, swatch }` to `THEMES` in `src/lib/theme.ts`.
3. Add a translation for `name` in the `themes` object of **every** locale
   file (`en/ur/de/ar/hi.json`).

**Memory:** the new theme id and accent hex.

---

## Skill: Add / change UI text (i18n)

Every UI string in this app is translated — never hardcode any new text,
get it through `t()`.

1. Add the new key in `src/locales/en.json` (dot-path nested object, like
   `settings.newField`).
2. **Immediately** add the same key in the other 4 files (`ur.json`,
   `de.json`, `ar.json`, `hi.json`) too — their structure must always match
   English 100% (no missing/extra key). To add a new locale, also add it to
   the `locales` object and `LOCALE_NAMES` in `src/locales/index.ts`; if it
   is an RTL script, also add it to the `RTL_LOCALES` set.
3. In the component, take `const { t } = useI18n();` (from
   `@/components/I18nProvider`) and use `t("group.key")`.
4. If you need bold/italic/code, write `**bold**` / `*italic*` / `` `code` ``
   in the locale string itself and render it in the component with
   `renderRich(t("..."))` — every translation carries its own emphasis in
   place, no need to break up the JSX.
5. To put a JSX element (like a `<Link>`) in the middle of a translated
   sentence, keep a `{tokenName}` in the locale string and use
   `interpolate(t("..."), { tokenName: <Link>...</Link> })`
   (see `setupWarning` in `page.tsx`).
6. To inject number/string values (like a model count), use
   `fmt(t("..."), { count: n })` — the `{count}` token will be replaced.

**Memory:** where the new key was added, which 5 (or more) locales were updated.

---

## Skill: Add a new model to the model overrides table (`proxy.js`)

When a new NVIDIA model needs a non-standard request/response shape (a
different field for reasoning, or a feature-config like a safety model),
add it to the `MODEL_OVERRIDES` object in `proxy.js` — there is no need to
touch the code translation logic (`anthropicToOpenAI`).

**Essential lesson (from a production bug):** never "guess" one model's
reasoning_effort value onto another model, even if they look similar. Kimi K3
only accepts `low`/`high`/`max` (it returns `400` on `medium`) — there is no
universal scale you can assume. Take every model's value from **its own**
NVIDIA example, keep it hardcoded/fixed — these models must stay completely
unaffected by the global setting.

1. Confirm the exact fields from NVIDIA's official code example (verify
   against the docs too if possible — do not rely on example code alone,
   it sometimes has placeholder values).
2. **First decide: does the model support reasoning or not?**
   - It does not (no reasoning field anywhere in the example) →
     `{ mode: "none" }`. The global `REASONING_EFFORT` must not reach this
     model either.
   - It takes a top-level `reasoning_effort` string → `reasoningEffortValue:
"max"` (or whatever exact value is in NVIDIA's example) — **fixed**,
     nothing to do with the global setting.
   - It needs the effort nested in `chat_template_kwargs` → write the same
     fixed value directly there too (like `reasoning_effort: "high"`), no
     `REASONING_EFFORT` reference.
3. Add the remaining entries in `MODEL_OVERRIDES["model/id"]`:
   - `dropTopLevelReasoningEffort: true` — drop the top-level field (when
     the `chatTemplateKwargs`/`reasoningBudget` route is being used)
   - `chatTemplateKwargs: () => ({...})` — fields to merge into
     `chat_template_kwargs`
   - `reasoningBudget: true` — to send a top-level `reasoning_budget`
     (from the `REASONING_BUDGET` env var)
4. If the response's reasoning field comes under a different name (like
   `reasoning` instead of `reasoning_content`), check both
   `openaiToAnthropic()` and `pipeStream()` — both parse independently.
5. Test against a mock upstream server: with at least 2–3 different global
   `REASONING_EFFORT` values (to confirm the model's fixed value stays the
   SAME across all of them and does not change with the global one) — see
   this session's test pattern (10 cases, 4 global settings, all passed).
   **If possible, also confirm with a real NVIDIA API call** — this bug was
   first caught only by a real request, not by a mock test (a mock only
   verifies the shape, not whether the value is valid).

**Memory:** the new model, what `mode: "none"` or `reasoningEffortValue`
was given, whether it was verified from docs/a real request or only assumed
from example code.

---

## Skill: Generate icons (before a build)

```bash
pnpm app:icon ./logo.png
```

Any square PNG (512px+). All sizes will be created in `src-tauri/icons/`.
Run this every time the logo changes.

**Memory:** when/why the logo changed (if it changed).
