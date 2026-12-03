// TokenDial classifier — runs 100% locally, no AI calls.
// Returns { tier: 1|2|3, label, reasons[] }  1=Haiku, 2=Sonnet, 3=Opus
const TD_SITE = location.hostname.includes("chatgpt") ? "chatgpt" : "claude";
const TD_TIERS = TD_SITE === "chatgpt"
  ? { 1: "Instant", 2: "Thinking", 3: "Pro" }
  : { 1: "Haiku", 2: "Sonnet", 3: "Opus" };

const TD_HEAVY = [
  "architect", "architecture", "design a system", "system design", "debug", "root cause",
  "refactor", "prove", "proof", "derive", "optimi", "strategy", "trade-off", "tradeoff",
  "step by step", "analy", "research", "evaluate", "critique", "complex", "algorithm",
  "multi-step", "plan out", "business plan", "financial model", "legal", "contract",
  "migrate", "security", "vulnerab", "concurrency", "race condition", "deep dive"
];
const TD_LIGHT = [
  "rewrite", "rephrase", "paraphrase", "summari", "tl;dr", "tldr", "translate", "fix grammar",
  "grammar", "spell", "typo", "shorten", "make it shorter", "list", "define", "what is",
  "synonym", "title for", "subject line", "caption", "format", "convert", "bullet",
  "reply to", "polite", "tweet", "hashtag", "emoji", "quick question", "eli5"
];

function tdClassify(text, opts = {}) {
  const t = (text || "").toLowerCase().trim();
  const reasons = [];
  if (!t) return { tier: 0, label: "", reasons };

  let score = 0;
  const words = t.split(/\s+/).length;

  if (words > 400) { score += 3; reasons.push("very long prompt"); }
  else if (words > 150) { score += 2; reasons.push("long prompt"); }
  else if (words < 25 && !TD_HEAVY.some(k => t.includes(k))) { score -= 1; reasons.push("short prompt"); }

  const codeBlocks = (t.match(/```/g) || []).length / 2;
  if (codeBlocks >= 1) { score += 2; reasons.push("contains code"); }
  if (/(error|exception|traceback|stack trace|undefined is not)/.test(t)) { score += 1; reasons.push("error / debugging"); }

  const heavy = TD_HEAVY.filter(k => t.includes(k));
  const light = TD_LIGHT.filter(k => t.includes(k));
  if (heavy.length) { score += Math.min(heavy.length, 3) * 1.5; reasons.push("deep-reasoning words: " + heavy.slice(0, 2).join(", ")); }
  if (light.length) { score -= Math.min(light.length, 2) * 1.5; reasons.push("simple-task words: " + light.slice(0, 2).join(", ")); }

  const questions = (t.match(/\?/g) || []).length;
  if (questions >= 3) { score += 1; reasons.push("multiple questions"); }
  if (opts.hasAttachment) { score += 1; reasons.push("has attachment"); }

  const tier = score >= 4 ? 3 : score >= 1 ? 2 : 1;
  return { tier, label: TD_TIERS[tier], reasons, score };
}

function tdTierFromModelName(name) {
  const n = (name || "").toLowerCase();
  if (TD_SITE === "chatgpt") {
    if (/\bpro\b/.test(n)) return 3;
    if (n.includes("thinking") || n.includes("reason") || /\bo\d/.test(n)) return 2;
    if (n.includes("instant") || n.includes("mini") || n.includes("nano") || n.includes("fast")) return 1;
    return 0; // "Auto" or unknown -> suggestion only
  }
  if (n.includes("opus") || n.includes("mythos") || n.includes("fable")) return 3;
  if (n.includes("sonnet")) return 2;
  if (n.includes("haiku")) return 1;
  return 0;
}
