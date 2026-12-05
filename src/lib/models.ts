import type { CatalogEntry } from "./types";

/**
 * Ye app ka **poora aur sirf** model catalog hai — hardcoded, koi live
 * NVIDIA fetch nahi. Har model NVIDIA ke apne official code example se
 * verified hai (dekhein `src-tauri/resources/proxy.js` ka
 * `MODEL_OVERRIDES` — id yahan aur wahan match hona zaroori hai).
 *
 * Naya model add karna ho: pehle `proxy.js` ke `MODEL_OVERRIDES` mein uska
 * asal request-shape verify/add karein (agar zaroori ho), phir yahan entry
 * add karein. `agentic: true` sirf un models ko dein jo tool/function
 * calling support karte hain — Claude Code ka har kaam (file read/edit,
 * bash) ek tool call hai, is ke baghair model sirf baatein karega.
 *
 * Last verified: **2026-12-05** — `build.nvidia.com/models` (93 models),
 * `integrate.api.nvidia.com/v1/models` (31 models), aur har naye model ka
 * apna official page (`build.nvidia.com/...md` code example).
 *
 * 2026-12-05 refresh — **12 models NVIDIA se hat gaye** (na `/v1/models`
 * list mein, na build page par — teeno sources se confirm): `kimi-k3`
 * (successor `kimi-k3.1-pro` ne liya), `deepseek-v4.1-flash`, `glm-5.3`,
 * `nemotron-3-super-120b-a12b`, `gpt-oss-20b`, `mistral-nemotron`,
 * `muse-glimmer-30b`, `gemma-4-31b-it`, `llama-3.2-11b/90b-vision`,
 * `diffusiongemma-26b-a4b-it`, `llama-guard-4-12b`. **8 naye add hue:**
 * `kimi-k3.1-pro`, `mistral-large-4-1t-a52b`, `minimax-m3.1-flash`,
 * `step-5-preview`, `inkling-2-small`, `nemotron-3.5-bolt-e4b`,
 * `nemotron-3.5-super-vl-120b-a12b`, `llama-3.1-nemoguard-8b-topic-control`.
 * Kimi K3 ki `reasoning_effort: "max"` + `seed: 0` values K3.1 Pro par
 * NAHI carry ki gayin — uska NVIDIA example bilkul plain hai, aur doosre
 * model ki value guess karna wahi bug hai jo Kimi K3 par hua tha.
 *
 * Jaan-boojh kar yahan NAHI hain: embeddings/rerank, ASR/TTS, image/video
 * generation, OCR/document, biology, tabular models — sab `/v1/chat/completions`
 * use hi nahi karte (alag endpoint / alag API shape), is proxy ke
 * architecture se bahar hain. `google/paligemma` aur `nvidia/kumo-relational`
 * bhi isi wajah se bahar hain (dekhein MEMORY.md). `gemma-3-12b/4b-it`,
 * `starcoder2-15b` aur `cosmos-reason2-8b` `/v1/models` mein hain magar
 * build `/models` page par nahi aur unka verify-able code example nahi
 * mila — is liye abhi add nahi kiye.
 */
export const MODEL_CATALOG: CatalogEntry[] = [
  // ---- Recommended for Claude Code (tool-calling capable) ----
  { id: "moonshotai/kimi-k3.1-pro", category: "Text / General", agentic: true },
  { id: "z-ai/glm-5.3-flash", category: "Text / General", agentic: true },
  { id: "nvidia/nemotron-3-ultra-550b-a55b", category: "Reasoning", agentic: true },
  { id: "nvidia/nemotron-3.5-lightning-30b-a3b", category: "Reasoning", agentic: true },
  { id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning", category: "Reasoning", agentic: true },
  {
    id: "nvidia/nemotron-3.5-super-vl-120b-a12b",
    category: "Reasoning",
    agentic: true,
  },
  { id: "nvidia/nemotron-3.5-bolt-e4b", category: "Reasoning", agentic: true },
  { id: "mistralai/mistral-large-4-1t-a52b", category: "Reasoning", agentic: true },
  { id: "minimaxai/minimax-m3.1-flash", category: "Coding", agentic: true },
  { id: "stepfun-ai/step-5-preview", category: "Reasoning", agentic: true },
  { id: "thinkingmachines/inkling-2-small", category: "Reasoning", agentic: true },
  { id: "poolside/laguna-xs-2.1", category: "Coding", agentic: true },

  // ---- Vision / Multimodal ----
  { id: "nvidia/ising-calibration-1.5-31b", category: "Vision / Multimodal", agentic: false },

  // ---- Safety / Moderation (classifiers — Claude Code ke liye nahi) ----
  {
    id: "nvidia/llama-3.1-nemoguard-8b-topic-control",
    category: "Safety / Moderation",
    agentic: false,
  },
  {
    id: "nvidia/llama-3.1-nemotron-safety-guard-8b-v3",
    category: "Safety / Moderation",
    agentic: false,
  },
  { id: "nvidia/nemotron-3.5-content-safety", category: "Safety / Moderation", agentic: false },
];

export const RECOMMENDED_GROUP = "Recommended for Claude Code";

const GROUP_ORDER = [
  RECOMMENDED_GROUP,
  "Coding",
  "Reasoning",
  "Text / General",
  "Vision / Multimodal",
  "Safety / Moderation",
];

export interface ModelGroup {
  name: string;
  models: CatalogEntry[];
}

/**
 * Agentic models sab se upar apne group mein, baaki category ke hisaab se.
 * Claude Code ke liye tool calling zaroori hai — is liye wo distinction sab
 * se pehle dikhna chahiye.
 */
export function groupModels(entries: CatalogEntry[]): ModelGroup[] {
  const buckets = new Map<string, CatalogEntry[]>();

  for (const entry of entries) {
    const name = entry.agentic ? RECOMMENDED_GROUP : entry.category;
    const bucket = buckets.get(name);
    if (bucket) bucket.push(entry);
    else buckets.set(name, [entry]);
  }

  const known = GROUP_ORDER.filter((g) => buckets.has(g));
  const rest = [...buckets.keys()].filter((g) => !GROUP_ORDER.includes(g)).sort();

  return [...known, ...rest].map((name) => ({
    name,
    models: (buckets.get(name) ?? []).sort((a, b) => a.id.localeCompare(b.id)),
  }));
}
