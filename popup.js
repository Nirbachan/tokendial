function load() {
  chrome.storage.local.get({ stats: {} }, ({ stats: s }) => {
    const p = s.prompts || 0;
    document.getElementById("prompts").textContent = p;
    document.getElementById("rightPct").textContent = p ? Math.round(100 * (s.rightSized || 0) / p) + "%" : "–";
    document.getElementById("applied").textContent = s.applied || 0;
    document.getElementById("overruled").textContent = s.overruled || 0;
    const tot = (s.haiku || 0) + (s.sonnet || 0) + (s.opus || 0) || 1;
    document.getElementById("sites").textContent = `Claude: ${s.site_claude || 0} · ChatGPT: ${s.site_chatgpt || 0}`;
    document.getElementById("mH").style.width = (100 * (s.haiku || 0) / tot) + "%";
    document.getElementById("mS").style.width = (100 * (s.sonnet || 0) / tot) + "%";
    document.getElementById("mO").style.width = (100 * (s.opus || 0) / tot) + "%";
  });
}
document.getElementById("reset").onclick = () => chrome.storage.local.set({ stats: {} }, load);
load();
