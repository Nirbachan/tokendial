// TokenDial content script for claude.ai
(() => {
  let badge, lastSuggestion = null, applied = false, debounce;

  const IS_GPT = location.hostname.includes("chatgpt");
  const COMPOSER = '#prompt-textarea, ' + 'div[contenteditable="true"], textarea, [role="textbox"]';
  const $composer = () => {
    const all = [...document.querySelectorAll(COMPOSER)].filter(el => el.offsetParent !== null);
    return all.find(el => el.closest('fieldset, form')) || all[all.length - 1];
  };
  const textOf = el => (el ? (el.value !== undefined ? el.value : el.innerText) : "");
  const $modelBtn = () =>
    document.querySelector('[data-testid="model-selector-dropdown"], [data-testid="model-switcher-dropdown-button"]') ||
    [...document.querySelectorAll("button")].find(b => /opus|sonnet|haiku|chatgpt|gpt-|instant|thinking|\bauto\b/i.test(b.textContent || "") && b.textContent.length < 40);
  const currentModel = () => ($modelBtn()?.textContent || "").trim();
  const hasAttachment = () => !!document.querySelector('[data-testid*="file-thumbnail"], [data-testid*="attachment"]');

  function bump(key, n = 1) {
    chrome.storage.local.get({ stats: {} }, ({ stats }) => {
      stats[key] = (stats[key] || 0) + n;
      chrome.storage.local.set({ stats });
    });
  }

  function ensureBadge() {
    if (badge && document.body.contains(badge)) return badge;
    badge = document.createElement("div");
    badge.id = "tokendial-badge";
    badge.innerHTML = `
      <div class="td-knob"><div class="td-needle"></div></div>
      <div class="td-text"><div class="td-title"></div><div class="td-why"></div></div>
      <button class="td-apply">Switch</button>
      <button class="td-close" title="Hide">×</button>`;
    document.body.appendChild(badge);
    badge.querySelector(".td-apply").onclick = applySuggestion;
    badge.querySelector(".td-close").onclick = () => badge.classList.remove("td-show");
    return badge;
  }

  function render(result) {
    const b = ensureBadge();
    const cur = currentModel();
    const curTier = tdTierFromModelName(cur);
    if (!result.tier) { b.classList.remove("td-show"); return; }

    const unknown = curTier === 0;
    const match = curTier === result.tier;
    const over = !unknown && curTier > result.tier;
    b.dataset.state = unknown ? "ok" : match ? "ok" : over ? "over" : "under";
    b.querySelector(".td-needle").style.transform = `rotate(${(result.tier - 2) * 60}deg)`;
    b.querySelector(".td-title").textContent = unknown
      ? `Suggested: ${result.label}`
      : match
      ? `${result.label} is the right fit ✓`
      : over
        ? `${result.label} is enough — save tokens`
        : `This may need ${result.label}`;
    b.querySelector(".td-why").textContent = result.reasons.slice(0, 2).join(" · ");
    b.querySelector(".td-apply").style.display = (match || unknown || IS_GPT) ? "none" : "";
    b.classList.add("td-show");

    const key = result.tier + "|" + curTier;
    if (!match && lastSuggestion?.key !== key) bump("suggested");
    lastSuggestion = { ...result, curTier, key };
  }

  function evaluate() {
    const c = $composer();
    if (!c) return;
    applied = false;
    render(tdClassify(textOf(c), { hasAttachment: hasAttachment() }));
  }

  // Best-effort: open Claude's model picker and click the suggested model.
  async function applySuggestion() {
    if (!lastSuggestion) return;
    const btn = $modelBtn();
    if (!btn) return flash("Couldn't find the model picker — switch manually");
    btn.click();
    await new Promise(r => setTimeout(r, 350));
    const target = [...document.querySelectorAll('[role="menuitem"], [role="option"], [role="menuitemradio"]')]
      .find(el => new RegExp(lastSuggestion.label, "i").test(el.textContent || ""));
    if (!target) {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      return flash(`${lastSuggestion.label} isn't in your picker — switch manually`);
    }
    target.click();
    applied = true;
    bump("applied");
    setTimeout(evaluate, 400);
  }

  function flash(msg) {
    const why = ensureBadge().querySelector(".td-why");
    why.textContent = msg;
  }

  // Track what happens on send
  function onSend() {
    if (!lastSuggestion || !lastSuggestion.tier) return;
    const curTier = tdTierFromModelName(currentModel());
    bump("prompts");
    if (curTier === lastSuggestion.tier) bump("rightSized");
    else if (curTier > lastSuggestion.tier && !applied) bump("overruled");
    if (curTier === 1) bump("haiku");
    if (curTier === 2) bump("sonnet");
    if (curTier === 3) bump("opus");
    bump(IS_GPT ? "site_chatgpt" : "site_claude");
    setTimeout(() => badge?.classList.remove("td-show"), 300);
  }

  // Poll the composer (works even if claude.ai swallows input events)
  let lastText = null;
  setInterval(() => {
    const t = textOf($composer());
    if (t !== lastText) {
      lastText = t;
      clearTimeout(debounce);
      debounce = setTimeout(evaluate, 400);
    }
  }, 500);
  console.log("[TokenDial] loaded; composer found:", !!$composer());

  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && e.target.closest?.(COMPOSER)) onSend();
  }, true);

  document.addEventListener("click", e => {
    const b = e.target.closest?.("button");
    if (b && /send/i.test(b.getAttribute("aria-label") || "")) onSend();
  }, true);
})();
