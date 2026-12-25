import {
  COMMON_KERNING_PAIRS,
  COMMON_SPACING_STRINGS,
  FontraAdapter,
  SPECIMEN_PRESETS,
  analyzeSequence,
  generateFeaKerning,
  suggestHeuristicKern,
} from "./core.js";
import {
  COVERAGE_GROUP_LABELS,
  COVERAGE_GROUP_ORDER,
  LANGUAGE_PRESETS,
  evaluateCoverage,
} from "./languages.js";

const TABS = [
  { id: "reference", label: "Reference" },
  { id: "spacing", label: "Spacing" },
  { id: "language", label: "Language" },
  { id: "specimen", label: "Specimen" },
  { id: "kerning", label: "Kerning" },
];

const STYLES = `
.fsl-root {
  --fsl-bg: #ffffff;
  --fsl-surface: #f4f5f7;
  --fsl-border: #d0d5dd;
  --fsl-text: #14181f;
  --fsl-muted: #5a6472;
  --fsl-accent: #1d6feb;
  --fsl-accent-fg: #ffffff;
  --fsl-ok: #137333;
  --fsl-warn: #b06000;
  --fsl-err: #c5221f;

  box-sizing: border-box;
  width: 100%;
  background: var(--fsl-bg);
  color: var(--fsl-text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 12px;
  line-height: 1.35;
  padding: 8px;
  overflow: hidden;
}

.fsl-root[data-theme="dark"] {
  --fsl-bg: #16191e;
  --fsl-surface: #20252d;
  --fsl-border: #363d48;
  --fsl-text: #e8edf2;
  --fsl-muted: #9aa5b4;
  --fsl-accent: #4c9aff;
  --fsl-accent-fg: #0b1017;
  --fsl-ok: #6dd58c;
  --fsl-warn: #fdd663;
  --fsl-err: #f28b82;
}

@media (prefers-color-scheme: dark) {
  .fsl-root[data-theme="system"] {
    --fsl-bg: #16191e;
    --fsl-surface: #20252d;
    --fsl-border: #363d48;
    --fsl-text: #e8edf2;
    --fsl-muted: #9aa5b4;
    --fsl-accent: #4c9aff;
    --fsl-accent-fg: #0b1017;
    --fsl-ok: #6dd58c;
    --fsl-warn: #fdd663;
    --fsl-err: #f28b82;
  }
}

.fsl-root *, .fsl-root *::before, .fsl-root *::after {
  box-sizing: border-box;
}

.fsl-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.fsl-title {
  font-weight: 700;
  font-size: 12px;
  white-space: nowrap;
}

.fsl-status {
  font-size: 10px;
  color: var(--fsl-muted);
  white-space: nowrap;
}

.fsl-tabs {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: 4px;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 4px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--fsl-border);
  scrollbar-width: thin;
}

.fsl-tab {
  flex-shrink: 0;
  padding: 5px 10px;
  border: 1px solid var(--fsl-border);
  border-radius: 6px;
  background: var(--fsl-surface);
  color: var(--fsl-text);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.fsl-tab[aria-selected="true"] {
  background: var(--fsl-accent);
  color: var(--fsl-accent-fg);
  border-color: var(--fsl-accent);
}

.fsl-panel {
  display: none;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 4px;
}

.fsl-panel.is-active {
  display: block;
}

.fsl-strip {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: stretch;
  gap: 8px;
  width: max-content;
  min-width: 100%;
}

.fsl-card {
  flex-shrink: 0;
  background: var(--fsl-surface);
  border: 1px solid var(--fsl-border);
  border-radius: 6px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 170px;
}

.fsl-card-title {
  font-size: 11px;
  font-weight: 700;
  color: var(--fsl-muted);
  text-transform: uppercase;
  letter-spacing: 0.03em;
  white-space: nowrap;
}

.fsl-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
}

.fsl-input, .fsl-select, .fsl-textarea {
  background: var(--fsl-bg);
  color: var(--fsl-text);
  border: 1px solid var(--fsl-border);
  border-radius: 4px;
  padding: 4px 6px;
  font-size: 11px;
  font-family: inherit;
}

.fsl-btn {
  background: var(--fsl-bg);
  color: var(--fsl-text);
  border: 1px solid var(--fsl-border);
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}

.fsl-btn:hover {
  border-color: var(--fsl-accent);
}

.fsl-btn-primary {
  background: var(--fsl-accent);
  color: var(--fsl-accent-fg);
  border-color: var(--fsl-accent);
}

.fsl-preview {
  background: var(--fsl-bg);
  border: 1px dashed var(--fsl-border);
  border-radius: 4px;
  padding: 8px 10px;
  font-size: 28px;
  line-height: 1.2;
  white-space: nowrap;
  color: var(--fsl-text);
}

.fsl-glyph-chip {
  display: inline-block;
  padding: 2px 5px;
  margin: 1px;
  border-radius: 3px;
  font-size: 11px;
  border: 1px solid var(--fsl-border);
  background: var(--fsl-bg);
}

.fsl-glyph-chip.is-missing {
  color: var(--fsl-err);
  border-color: var(--fsl-err);
}

.fsl-glyph-chip.is-ok {
  color: var(--fsl-ok);
}

.fsl-muted {
  font-size: 10px;
  color: var(--fsl-muted);
}

.fsl-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  background: var(--fsl-bg);
  border: 1px solid var(--fsl-border);
}

.fsl-metrics-table {
  border-collapse: collapse;
  font-size: 11px;
}

.fsl-metrics-table th, .fsl-metrics-table td {
  padding: 3px 6px;
  border-bottom: 1px solid var(--fsl-border);
  text-align: left;
  white-space: nowrap;
}
`;

function injectStyles() {
  if (document.getElementById("fsl-styles")) return;
  const style = document.createElement("style");
  style.id = "fsl-styles";
  style.textContent = STYLES;
  document.head.appendChild(style);
}

export function createSpacingLab(container, hostContext = {}) {
  injectStyles();
  const adapter = new FontraAdapter(hostContext);

  const state = {
    activeTab: "reference",
    theme: "system",
    refChar: "H",
    refPartner: "O",
    refLsb: 50,
    refRsb: 50,
    spacingSeq: "Hamburgefonts",
    overrides: {},
    selectedLanguages: ["english"],
    specimenText: SPECIMEN_PRESETS.editorial,
    specimenSize: 22,
    specimenLineHeight: 1.35,
    specimenTracking: 0,
    kerningPairs: Object.fromEntries(
      COMMON_KERNING_PAIRS.map((p) => [p, suggestHeuristicKern(p, adapter)])
    ),
    customKernPair: "AV",
    statusNote: adapter.isConnected() ? "Fontra connected" : "Standalone / preview mode",
  };

  const root = document.createElement("div");
  root.className = "fsl-root";
  root.dataset.theme = state.theme;

  const topbar = document.createElement("div");
  topbar.className = "fsl-topbar";
  topbar.innerHTML = `
    <span class="fsl-title">Spacing Lab</span>
    <div class="fsl-row">
      <span class="fsl-status">${escapeHtml(state.statusNote)}</span>
      <select class="fsl-select" data-action="theme" aria-label="Theme">
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>
  `;

  const tabBar = document.createElement("div");
  tabBar.className = "fsl-tabs";
  tabBar.setAttribute("role", "tablist");

  const panelsHost = document.createElement("div");
  const panelEls = new Map();
  const tabEls = new Map();

  for (const tab of TABS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fsl-tab";
    btn.textContent = tab.label;
    btn.setAttribute("role", "tab");
    btn.dataset.tab = tab.id;
    tabEls.set(tab.id, btn);
    tabBar.appendChild(btn);

    const panel = document.createElement("div");
    panel.className = "fsl-panel";
    panel.setAttribute("role", "tabpanel");
    panel.dataset.panel = tab.id;
    panelEls.set(tab.id, panel);
    panelsHost.appendChild(panel);
  }

  root.append(topbar, tabBar, panelsHost);
  container.innerHTML = "";
  container.appendChild(root);

  function setActiveTab(tabId) {
    state.activeTab = tabId;
    for (const [id, btn] of tabEls) {
      btn.setAttribute("aria-selected", id === tabId ? "true" : "false");
    }
    for (const [id, panel] of panelEls) {
      panel.classList.toggle("is-active", id === tabId);
    }
    renderActivePanel();
  }

  function renderActivePanel() {
    const panel = panelEls.get(state.activeTab);
    if (!panel) return;
    if (state.activeTab === "reference") renderReference(panel);
    if (state.activeTab === "spacing") renderSpacing(panel);
    if (state.activeTab === "language") renderLanguage(panel);
    if (state.activeTab === "specimen") renderSpecimen(panel);
    if (state.activeTab === "kerning") renderKerning(panel);
  }

  function renderReference(panel) {
    const family = adapter.getActiveFontFamily();
    const fontStyle = family ? `font-family:'${escapeHtml(family)}',sans-serif;` : "";
    const pairString = `HH${state.refChar}HH OO${state.refPartner}OO ${state.refChar}${state.refPartner}${state.refChar}`;
    const m = adapter.getGlyphMetrics(state.refChar);

    panel.innerHTML = `
      <div class="fsl-strip">
        <div class="fsl-card">
          <div class="fsl-card-title">Controls</div>
          <div class="fsl-row">
            <label>Glyph <input class="fsl-input" style="width:42px" data-ref="char" value="${escapeHtml(state.refChar)}" maxlength="2" /></label>
            <label>Pair <input class="fsl-input" style="width:42px" data-ref="partner" value="${escapeHtml(state.refPartner)}" maxlength="2" /></label>
          </div>
          <div class="fsl-row">
            <button type="button" class="fsl-btn" data-preset="H-O">H-O Test</button>
            <button type="button" class="fsl-btn" data-preset="n-o">n-o Test</button>
          </div>
        </div>
        <div class="fsl-card">
          <div class="fsl-card-title">Sidebearings (${escapeHtml(state.refChar)})</div>
          <div class="fsl-row">
            <label>LSB <input class="fsl-input" style="width:56px" type="number" data-ref="lsb" value="${state.refLsb}" /></label>
            <label>RSB <input class="fsl-input" style="width:56px" type="number" data-ref="rsb" value="${state.refRsb}" /></label>
          </div>
          <div class="fsl-row">
            <button type="button" class="fsl-btn fsl-btn-primary" data-action="apply-ref">Apply</button>
            <span class="fsl-muted">${m ? `Font width: ${m.width}` : "No live glyph metrics"}</span>
          </div>
        </div>
        <div class="fsl-card">
          <div class="fsl-card-title">Reference Preview</div>
          <div class="fsl-preview" style="${fontStyle} letter-spacing:${(state.refLsb + state.refRsb - 100) / 10}px">
            ${escapeHtml(pairString)}
          </div>
          <span class="fsl-muted">Live outline rendering requires host SVG/canvas access.</span>
        </div>
      </div>
    `;
  }

  function renderSpacing(panel) {
    const analysis = analyzeSequence(state.spacingSeq, adapter, state.overrides);
    const presetButtons = COMMON_SPACING_STRINGS.map(
      (s) => `<button type="button" class="fsl-btn" data-seq-preset="${escapeHtml(s)}">${escapeHtml(s)}</button>`
    ).join("");

    const rowsHtml = analysis.rows
      .map(
        (r) => `
      <tr>
        <td><strong>${escapeHtml(r.char)}</strong></td>
        <td>${r.lsb}</td>
        <td>${r.rsb}</td>
        <td>${r.width}</td>
        <td class="fsl-muted">${r.source}</td>
      </tr>`
      )
      .join("");

    const suggestText = analysis.suggestions.length
      ? analysis.suggestions.map((s) => `<div class="fsl-muted">${escapeHtml(s.message)}</div>`).join("")
      : `<div class="fsl-muted">Spacing spread looks balanced (ΔLSB ${analysis.spreadLsb}, ΔRSB ${analysis.spreadRsb}).</div>`;

    panel.innerHTML = `
      <div class="fsl-strip">
        <div class="fsl-card">
          <div class="fsl-card-title">Sequence</div>
          <input class="fsl-input" data-spacing="seq" value="${escapeHtml(state.spacingSeq)}" placeholder="3+ glyph sequence" />
          <div class="fsl-row" style="overflow-x:auto;max-width:280px">${presetButtons}</div>
          <div class="fsl-preview" style="font-size:22px">${escapeHtml(state.spacingSeq)}</div>
        </div>
        <div class="fsl-card">
          <div class="fsl-card-title">Metrics & Spread</div>
          <table class="fsl-metrics-table">
            <thead><tr><th>Glyph</th><th>LSB</th><th>RSB</th><th>Width</th><th>Src</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="fsl-card">
          <div class="fsl-card-title">Summary & Hints</div>
          <div>Avg LSB: <strong>${analysis.avgLsb}</strong> · RSB: <strong>${analysis.avgRsb}</strong> · W: <strong>${analysis.avgWidth}</strong></div>
          <div>Spread LSB: <strong>${analysis.spreadLsb}</strong> · RSB: <strong>${analysis.spreadRsb}</strong></div>
          ${suggestText}
        </div>
      </div>
    `;
  }

  function renderLanguage(panel) {
    const avail = adapter.getAvailableCharacters();
    const result = evaluateCoverage(state.selectedLanguages, avail);
    const checkboxes = Object.values(LANGUAGE_PRESETS)
      .map(
        (p) => `
      <label class="fsl-row" style="font-size:11px;white-space:nowrap">
        <input type="checkbox" data-lang="${p.id}" ${state.selectedLanguages.includes(p.id) ? "checked" : ""} />
        ${escapeHtml(p.name)}
      </label>`
      )
      .join("");

    const groupCards = COVERAGE_GROUP_ORDER.map((key) => {
      const g = result.groups[key];
      const chips = g.required.length
        ? g.required
            .map((ch) => {
              const ok = avail.has(ch);
              return `<span class="fsl-glyph-chip ${ok ? "is-ok" : "is-missing"}">${escapeHtml(ch)}</span>`;
            })
            .join("")
        : `<span class="fsl-muted">None required</span>`;
      return `
        <div class="fsl-card" style="min-width:190px;max-width:260px">
          <div class="fsl-card-title">${COVERAGE_GROUP_LABELS[key]} (${g.supported.length}/${g.required.length})</div>
          <div>${chips}</div>
        </div>
      `;
    }).join("");

    const firstLang = LANGUAGE_PRESETS[state.selectedLanguages[0] || "english"];
    panel.innerHTML = `
      <div class="fsl-strip">
        <div class="fsl-card">
          <div class="fsl-card-title">Languages</div>
          ${checkboxes}
          <div>Coverage: <span class="fsl-badge">${result.percentage}%</span> (${result.totalSupported}/${result.totalRequired})</div>
          <span class="fsl-muted">Character coverage analysis only (not official certification).</span>
        </div>
        <div class="fsl-card" style="max-width:240px">
          <div class="fsl-card-title">Sample Text (${escapeHtml(firstLang.name)})</div>
          <div class="fsl-muted">${escapeHtml(firstLang.sampleWords.join(" · "))}</div>
          <div>${escapeHtml(firstLang.sampleParagraph)}</div>
        </div>
        ${groupCards}
      </div>
    `;
  }

  function renderSpecimen(panel) {
    const family = adapter.getActiveFontFamily();
    const fontStyle = family ? `font-family:'${escapeHtml(family)}',sans-serif;` : "";
    const presetBtns = Object.entries(SPECIMEN_PRESETS)
      .map(
        ([k, text]) =>
          `<button type="button" class="fsl-btn" data-specimen-preset="${k}">${k}</button>`
      )
      .join("");

    panel.innerHTML = `
      <div class="fsl-strip">
        <div class="fsl-card" style="min-width:220px">
          <div class="fsl-card-title">Specimen Input</div>
          <textarea class="fsl-textarea" rows="3" data-spec="text">${escapeHtml(state.specimenText)}</textarea>
          <div class="fsl-row">${presetBtns}</div>
        </div>
        <div class="fsl-card">
          <div class="fsl-card-title">Typography Controls</div>
          <label class="fsl-row">Size <input type="range" min="12" max="64" value="${state.specimenSize}" data-spec="size" /> <span>${state.specimenSize}px</span></label>
          <label class="fsl-row">Leading <input type="range" min="0.9" max="2.2" step="0.05" value="${state.specimenLineHeight}" data-spec="lh" /> <span>${state.specimenLineHeight}</span></label>
          <label class="fsl-row">Track <input type="range" min="-2" max="10" step="0.5" value="${state.specimenTracking}" data-spec="track" /> <span>${state.specimenTracking}px</span></label>
        </div>
        <div class="fsl-card" style="min-width:280px;max-width:520px">
          <div class="fsl-card-title">Live Preview ${family ? `(${escapeHtml(family)})` : "(fallback system font)"}</div>
          <div style="${fontStyle} font-size:${state.specimenSize}px; line-height:${state.specimenLineHeight}; letter-spacing:${state.specimenTracking}px; white-space:normal;">
            ${escapeHtml(state.specimenText)}
          </div>
        </div>
      </div>
    `;
  }

  function renderKerning(panel) {
    const family = adapter.getActiveFontFamily();
    const fontStyle = family ? `font-family:'${escapeHtml(family)}',sans-serif;` : "";
    const pairCards = Object.entries(state.kerningPairs)
      .slice(0, 10)
      .map(
        ([pair, val]) => `
        <div class="fsl-card" style="min-width:120px">
          <div class="fsl-card-title">Pair ${escapeHtml(pair)}</div>
          <div class="fsl-preview" style="${fontStyle} font-size:24px; letter-spacing:${Number(val) / 20}px">${escapeHtml(pair)}</div>
          <input class="fsl-input" type="number" step="5" value="${val}" data-kern-pair="${escapeHtml(pair)}" />
        </div>`
      )
      .join("");

    panel.innerHTML = `
      <div class="fsl-strip">
        <div class="fsl-card">
          <div class="fsl-card-title">Custom Pair & Export</div>
          <div class="fsl-row">
            <input class="fsl-input" style="width:54px" maxlength="2" data-kern="custom" value="${escapeHtml(state.customKernPair)}" />
            <button type="button" class="fsl-btn" data-action="add-kern">Add Pair</button>
          </div>
          <button type="button" class="fsl-btn fsl-btn-primary" data-action="export-fea">Export .fea</button>
          <span class="fsl-muted">Heuristic suggestions only — verify optically.</span>
        </div>
        ${pairCards}
      </div>
    `;
  }

  // Delegated listeners (single registration — prevents duplicates)
  tabBar.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".fsl-tab");
    if (!btn) return;
    setActiveTab(btn.dataset.tab);
  });

  topbar.addEventListener("change", (ev) => {
    if (ev.target.dataset.action === "theme") {
      state.theme = ev.target.value;
      root.dataset.theme = state.theme;
    }
  });

  panelsHost.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.dataset.preset === "H-O") {
      state.refChar = "H";
      state.refPartner = "O";
      renderActivePanel();
    } else if (t.dataset.preset === "n-o") {
      state.refChar = "n";
      state.refPartner = "o";
      renderActivePanel();
    } else if (t.dataset.action === "apply-ref") {
      const res = adapter.applySidebearings(state.refChar, state.refLsb, state.refRsb);
      topbar.querySelector(".fsl-status").textContent = res.ok
        ? `Updated ${state.refChar}`
        : res.reason;
    } else if (t.dataset.seqPreset) {
      state.spacingSeq = t.dataset.seqPreset;
      renderActivePanel();
    } else if (t.dataset.specimenPreset) {
      state.specimenText = SPECIMEN_PRESETS[t.dataset.specimenPreset] || state.specimenText;
      renderActivePanel();
    } else if (t.dataset.action === "add-kern") {
      const pair = (state.customKernPair || "").slice(0, 2);
      if (pair.length === 2) {
        state.kerningPairs[pair] = suggestHeuristicKern(pair, adapter);
        renderActivePanel();
      }
    } else if (t.dataset.action === "export-fea") {
      const fea = generateFeaKerning(state.kerningPairs);
      downloadTextFile("spacing-lab-kerning.fea", fea);
    }
  });

  panelsHost.addEventListener("input", (ev) => {
    const t = ev.target;
    if (t.dataset.ref === "char") state.refChar = t.value || "H";
    if (t.dataset.ref === "partner") state.refPartner = t.value || "O";
    if (t.dataset.ref === "lsb") state.refLsb = Number(t.value) || 0;
    if (t.dataset.ref === "rsb") state.refRsb = Number(t.value) || 0;
    if (t.dataset.spacing === "seq") state.spacingSeq = t.value;
    if (t.dataset.spec === "text") state.specimenText = t.value;
    if (t.dataset.spec === "size") state.specimenSize = Number(t.value);
    if (t.dataset.spec === "lh") state.specimenLineHeight = Number(t.value);
    if (t.dataset.spec === "track") state.specimenTracking = Number(t.value);
    if (t.dataset.kern === "custom") state.customKernPair = t.value;
    if (t.dataset.kernPair) {
      state.kerningPairs[t.dataset.kernPair] = Number(t.value) || 0;
    }
  });

  panelsHost.addEventListener("change", (ev) => {
    const t = ev.target;
    if (t.dataset.lang) {
      const id = t.dataset.lang;
      if (t.checked) {
        if (!state.selectedLanguages.includes(id)) state.selectedLanguages.push(id);
      } else {
        state.selectedLanguages = state.selectedLanguages.filter((x) => x !== id);
        if (state.selectedLanguages.length === 0) state.selectedLanguages = ["english"];
      }
      renderActivePanel();
    } else if (t.dataset.ref || t.dataset.spacing || t.dataset.spec) {
      renderActivePanel();
    }
  });

  setActiveTab(state.activeTab);
  return { root, setActiveTab, adapter };
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, """);
}

/**
 * Default plugin entry hook expected by sidebar-style loaders.
 */
export default function init(container, context) {
  return createSpacingLab(container, context);
}