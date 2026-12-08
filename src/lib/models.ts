import type { CatalogEntry } from "./types";

/**
 * Ye app ka **poora aur sirf** model catalog hai — hardcoded, koi live
 * NVIDIA fetch nahi. Har model ka `id` NVIDIA ke code example wala hai aur
 * `src-tauri/resources/proxy.js` ke `MODEL_OVERRIDES` mein bhi hona zaroori
 * hai (dono 1:1 match — 13 models).
 *
 * Naya model add karna ho: pehle `proxy.js` ke `MODEL_OVERRIDES` mein uska
 * asal request-shape verify/add karein (agar zaroori ho), phir yahan entry
 * add karein. `agentic: true` sirf un models ko dein jo tool/function
 * calling support karte hain — Claude Code ka har kaam (file read/edit,
 * bash) ek tool call hai, is ke baghair model sirf baatein karega.
 *
 * Last updated: **2026-12-05** — NVIDIA build page ki list ke hisaab se.
 *
 * Jaan-boojh kar yahan NAHI hain:
 * - `nvidia/cosmos3-nano` (endpoint `/v1/cosmos/...`, image/video generation)
 *   aur `nvidia/kumo-relational` — `/v1/chat/completions` use hi nahi karte,
 *   is proxy ke architecture se bahar hain.
 * - Safety classifiers (`nemotron-3.5-content-safety`,
 *   `llama-3.1-nemotron-safety-guard-8b-v3`, `llama-3.1-nemoguard-8b-topic-control`)
 *   — ye classifier hain, Claude Code ke kaam ke nahi (aur nemoguard NVIDIA
 *   par "Downloadable" mark hai, hosted endpoint nahi). Dobara chahiye hon
 *   to `proxy.js` mein bhi entry add karein.
 * - Embeddings/rerank, ASR/TTS, image/video generation, OCR, biology models.
 */
export const MODEL_CATALOG: CatalogEntry[] = [
  // ---- Recommended for Claude Code (tool-calling capable) ----
  { id: "moonshotai/kimi-k3.1-pro", category: "Text / General", agentic: true },
  { id: "mistralai/mistral-large-4-1t-a52b", category: "Reasoning", agentic: true },
  { id: "minimaxai/minimax-m3.1-flash", category: "Coding", agentic: true },
  { id: "stepfun-ai/step-5-preview", category: "Reasoning", agentic: true },
  { id: "thinkingmachines/inkling-2-small", category: "Reasoning", agentic: true },
  { id: "z-ai/glm-5.3-flash", category: "Text / General", agentic: true },
  { id: "poolside/laguna-xs-2.1", category: "Coding", agentic: true },
  { id: "nvidia/nemotron-3-ultra-550b-a55b", category: "Reasoning", agentic: true },
  { id: "nvidia/nemotron-3.5-lightning-30b-a3b", category: "Reasoning", agentic: true },
  { id: "nvidia/nemotron-3.5-super-vl-120b-a12b", category: "Vision / Multimodal", agentic: true },
  { id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning", category: "Vision / Multimodal", agentic: true },

  // ---- Text / General (helper — tool calling hai, lekin Claude Code ke liye chhota) ----
  // bolt-e4b: 4B effective, 66K context, voice/device assistant ke liye bana
  // hai — Claude Code ka system prompt + tools hi context ka bada hissa kha
  // jate hain. Tool calling support karta hai, magar "Recommended" nahi.
  { id: "nvidia/nemotron-3.5-bolt-e4b", category: "Text / General", agentic: false },

  // ---- Vision / Multimodal ----
  { id: "nvidia/ising-calibration-1.5-31b", category: "Vision / Multimodal", agentic: false },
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
