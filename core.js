import Panel from "fontra/editor/panel.js";
import { LANGUAGES, CATEGORY_SETS, getRequiredCharacters, getSampleText } from "./languages.js";

const TABS = ["Reference", "Spacing", "Language", "Specimen", "Kerning"];
const COMMON_PAIRS = ["AV", "AW", "AT", "To", "Ta", "VA", "WA", "Yo"];
const PRESETS = {
  uppercase: "HHOHOOHOH",
  lowercase: "nnonoonon",
  round: "oecoqg",
  mixed: "Hamburgefontsiv 0123456789",
  punctuation: "H.O, H:O; H!O? (H) [O]"
};

const el = (tag, attrs = {}, children = []) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value !== undefined && value !== null) node.setAttribute(key, String(value));
  }
  for (const child of children) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
};

function field(labelText, control) {
  return el("label", { class: "sl-field" }, [el("span", { text: labelText }), control]);
}
function textInput(value, placeholder = "", type = "text") {
  const input = el("input", { type, value, placeholder, class: "sl-input" });
  return input;
}
function selectInput(options, value) {
  const select = el("select", { class: "sl-input" });
  for (const [v, label] of options) select.append(el("option", { value: v, text: label }));
  select.value = value;
  return select;
}
function button(text, callback, secondary = false) {
  return el("button", { class: secondary ? "sl-button secondary" : "sl-button", type: "button", onclick: callback }, [text]);
}
function uniqueChars(text) { return [...new Set([...text])]; }
function charLabel(char) { return `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`; }

export default class FontraSpacingLabPanel extends Panel {
  identifier = "fontra-spacing-lab-panel";
  iconPath = "/images/spacing-lab.svg";

  static styles = `
    .sidebar-spacing-lab { width:100%; height:100%; min-width:0; min-height:0; display:flex; flex-direction:column; color:var(--text-foreground-color, #222); background:var(--panel-background-color, #fff); box-sizing:border-box; font:12px/1.4 var(--fontra-ui-font, sans-serif); }
    .sidebar-spacing-lab * { box-sizing:border-box; }
    .sl-toolbar { display:flex; align-items:center; gap:6px; padding:7px; border-bottom:1px solid var(--panel-border-color, #ccc); flex:0 0 auto; }
    .sl-tabs { display:flex; flex:1 1 auto; min-width:0; overflow-x:auto; overflow-y:hidden; scrollbar-width:thin; gap:3px; }
    .sl-tab { flex:0 0 auto; border:1px solid var(--panel-border-color, #bbb); border-radius:5px; background:var(--panel-background-color, #fff); color:inherit; padding:5px 8px; cursor:pointer; white-space:nowrap; }
    .sl-tab[aria-selected=true] { background:var(--selected-background-color, #e4e7ff); border-color:var(--accent-color, #5965d8); color:var(--text-foreground-color, #222); }
    .sl-theme { width:76px; flex:0 0 76px; }
    .sl-viewport { width:100%; min-width:0; flex:1 1 auto; overflow-x:auto; overflow-y:hidden; scrollbar-width:thin; }
    .sl-panel { display:none; width:max-content; min-width:100%; padding:9px; gap:9px; align-items:flex-start; white-space:normal; }
    .sl-panel.active { display:flex; }
    .sl-card { flex:0 0 auto; min-width:180px; max-width:340px; border:1px solid var(--panel-border-color, #ccc); border-radius:7px; padding:8px; background:var(--panel-background-color, #fff); }
    .sl-card.wide { min-width:300px; max-width:520px; }
    .sl-card h3 { margin:0 0 7px; font-size:12px; font-weight:650; }
    .sl-row { display:flex; align-items:center; gap:7px; flex-wrap:nowrap; margin:5px 0; }
    .sl-row > * { flex-shrink:0; }
    .sl-field { display:flex; flex-direction:column; gap:3px; min-width:70px; color:var(--text-foreground-color, #222); }
    .sl-input { min-width:72px; max-width:100%; border:1px solid var(--panel-border-color, #aaa); border-radius:4px; padding:5px 6px; background:var(--text-input-background-color, #fff); color:var(--text-input-foreground-color, #222); font:inherit; }
    .sl-input[type=number] { width:78px; }
    .sl-input[type=range] { width:120px; }
    .sl-button { border:1px solid var(--accent-color, #5965d8); background:var(--accent-color, #5965d8); color:white; border-radius:5px; padding:5px 9px; cursor:pointer; white-space:nowrap; }
    .sl-button.secondary { background:transparent; color:inherit; border-color:var(--panel-border-color, #aaa); }
    .sl-muted { color:var(--text-muted-color, #777); }
    .sl-preview { border:1px dashed var(--panel-border-color, #aaa); border-radius:5px; padding:10px; min-width:250px; min-height:54px; white-space:pre-wrap; overflow-wrap:anywhere; font-family:serif; }
    .sl-glyphs { display:flex; gap:5px; flex-wrap:nowrap; align-items:center; min-height:60px; }
    .sl-glyph { display:flex; flex-direction:column; align-items:center; justify-content:center; min-width:38px; padding:5px; border:1px solid var(--panel-border-color, #ccc); border-radius:4px; font:28px/1.2 serif; }
    .sl-glyph small { font:9px/1.2 monospace; color:var(--text-muted-color, #777); }
    .sl-result { max-width:100%; white-space:normal; overflow-wrap:anywhere; }
    .sl-result-list { display:flex; flex-direction:column; gap:3px; max-height:none; }
    .sl-ok { color:#24834b; } .sl-missing { color:#bd453f; }
    .sl-bar { height:7px; background:var(--panel-border-color, #ddd); border-radius:9px; overflow:hidden; min-width:120px; }
    .sl-bar > i { display:block; height:100%; background:var(--accent-color, #5965d8); }
    .sl-code { font:11px/1.5 ui-monospace,monospace; white-space:pre; }
    .sl-status { padding:6px 8px; border-top:1px solid var(--panel-border-color, #ccc); color:var(--text-muted-color, #777); flex:0 0 auto; }
    .sl-hidden-input { display:none; }
    .sidebar-spacing-lab[data-theme=dark] { --panel-background-color:#242424; --panel-border-color:#4a4a4a; --text-foreground-color:#eee; --text-muted-color:#aaa; --text-input-background-color:#333; --text-input-foreground-color:#fff; --selected-background-color:#393d63; --accent-color:#929cff; }
    .sidebar-spacing-lab[data-theme=light] { --panel-background-color:#fff; --panel-border-color:#d0d0d0; --text-foreground-color:#222; --text-muted-color:#666; --text-input-background-color:#fff; --text-input-foreground-color:#222; --selected-background-color:#e9ebff; --accent-color:#5965d8; }
    @media (prefers-color-scheme: dark) { .sidebar-spacing-lab[data-theme=system] { --panel-background-color:#242424; --panel-border-color:#4a4a4a; --text-foreground-color:#eee; --text-muted-color:#aaa; --text-input-background-color:#333; --text-input-foreground-color:#fff; --selected-background-color:#393d63; --accent-color:#929cff; } }
    @media (prefers-color-scheme: light) { .sidebar-spacing-lab[data-theme=system] { --panel-background-color:#fff; --panel-border-color:#d0d0d0; --text-foreground-color:#222; --text-muted-color:#666; --text-input-background-color:#fff; --text-input-foreground-color:#222; --selected-background-color:#e9ebff; --accent-color:#5965d8; } }
  `;

  constructor(editorController) {
    super(editorController);
    this.editorController = editorController;
    this.activeTab = "Reference";
    this.theme = localStorage.getItem("fontra-spacing-lab-theme") || "system";
  }

  get glyphMap() {
    return this.editorController?.fontController?.glyphMap || {};
  }
  get glyphNames() { return Object.keys(this.glyphMap); }
  hasGlyph(char) {
    const cp = char.codePointAt(0);
    return Object.values(this.glyphMap).some((points) => Array.isArray(points) && points.includes(cp));
  }
  glyphNameFor(char) {
    const cp = char.codePointAt(0);
    return Object.entries(this.glyphMap).find(([, points]) => Array.isArray(points) && points.includes(cp))?.[0] || "";
  }

  getContentElement() {
    const root = el("div", { class: "sidebar-spacing-lab", "data-theme": this.theme });
    this.root = root;
    const tabs = el("nav", { class: "sl-tabs", role: "tablist", "aria-label": "Spacing Lab workspaces" });
    this.tabButtons = new Map();
    for (const tab of TABS) {
      const tabButton = el("button", { class: "sl-tab", role: "tab", "aria-selected": tab === this.activeTab, onclick: () => this.setTab(tab) }, [tab]);
      tabs.append(tabButton); this.tabButtons.set(tab, tabButton);
    }
    const themeSelect = selectInput([["system", "System"], ["light", "Light"], ["dark", "Dark"]], this.theme);
    themeSelect.classList.add("sl-theme");
    themeSelect.title = "Color theme";
    themeSelect.addEventListener("change", () => this.setTheme(themeSelect.value));
    root.append(el("div", { class: "sl-toolbar" }, [tabs, themeSelect]));

    this.viewport = el("div", { class: "sl-viewport" });
    this.panels = new Map();
    for (const tab of TABS) {
      const panel = el("section", { class: `sl-panel${tab === this.activeTab ? " active" : ""}`, role: "tabpanel", "aria-label": tab });
      this.panels.set(tab, panel); this.viewport.append(panel);
    }
    root.append(this.viewport);
    this.status = el("div", { class: "sl-status", text: "Glyph map available: checking…" });
    root.append(this.status);
    this.renderAllPanels();
    this.updateStatus();
    return root;
  }

  setTab(tab) {
    this.activeTab = tab;
    for (const [name, panel] of this.panels) panel.classList.toggle("active", name === tab);
    for (const [name, buttonNode] of this.tabButtons) buttonNode.setAttribute("aria-selected", String(name === tab));
  }
  setTheme(theme) {
    this.theme = theme;
    this.root.dataset.theme = theme;
    localStorage.setItem("fontra-spacing-lab-theme", theme);
  }
  updateStatus() {
    const count = Object.keys(this.glyphMap).length;
    this.status.textContent = count ? `${count.toLocaleString()} glyph names detected · read-only analysis mode` : "Glyph map unavailable. Open a font project to run coverage checks.";
  }
  renderAllPanels() {
    this.renderReference(); this.renderSpacing(); this.renderLanguage(); this.renderSpecimen(); this.renderKerning();
  }
  card(title, children, wide = false) { return el("div", { class: `sl-card${wide ? " wide" : ""}` }, [el("h3", { text: title }), ...children]); }
  message(text) { return el("div", { class: "sl-muted sl-result", text }); }
  renderGlyphRow(chars) {
    const row = el("div", { class: "sl-glyphs" });
    for (const char of uniqueChars(chars)) {
      const exists = this.hasGlyph(char);
      row.append(el("div", { class: "sl-glyph" }, [char, el("small", { text: exists ? this.glyphNameFor(char) : "missing" })]));
    }
    return row;
  }
  renderReference() {
    const panel = this.panels.get("Reference"); panel.replaceChildren();
    const ref = textInput("H O n o", "Glyphs / sequence");
    const left = textInput("0", "", "number"); left.value = 0;
    const right = textInput("0", "", "number"); right.value = 0;
    const preview = el("div", { class: "sl-preview" }, [this.renderGlyphRow(ref.value.replace(/\s+/g, ""))]);
    const update = () => { preview.replaceChildren(this.renderGlyphRow(ref.value.replace(/\s+/g, ""))); };
    ref.addEventListener("input", update);
    const customPair = textInput("AV", "e.g. H O");
    const pairPreview = el("div", { class: "sl-preview" }, [this.renderGlyphRow("AV")]);
    customPair.addEventListener("input", () => pairPreview.replaceChildren(this.renderGlyphRow(customPair.value)));
    panel.append(
      this.card("Reference sequences", [field("Sequence", ref), preview, el("div", { class: "sl-row" }, [field("Test LSB", left), field("Test RSB", right)]) , this.message("Sidebearing fields are sandbox values only. Fontra's verified plugin surface does not expose a documented glyph-metric write operation here.")], true),
      this.card("Custom glyph pair", [field("Pair", customPair), pairPreview, this.message("Glyph presence is checked against the active font cmap. Outline rendering is not exposed through the verified panel API.")])
    );
  }
  renderSpacing() {
    const panel = this.panels.get("Spacing"); panel.replaceChildren();
    const seq = textInput("nono", "Type glyph sequence");
    const length = selectInput([["3", "3 glyphs"], ["4", "4 glyphs"], ["5", "5 glyphs"], ["6", "6 glyphs"], ["all", "All"]], "4");
    const preview = el("div", { class: "sl-preview" }, [this.renderGlyphRow(seq.value)]);
    const update = () => {
      const count = length.value === "all" ? seq.value.length : Number(length.value);
      preview.replaceChildren(this.renderGlyphRow(seq.value.slice(0, count)));
    };
    seq.addEventListener("input", update);
    length.addEventListener("change", update);
    const suggestions = el("div", { class: "sl-result" }, ["Spacing suggestions are unavailable until per-glyph metrics can be read through a documented API."]);
    const metricNote = this.message("This workspace currently performs sequence and cmap checks only. LSB, RSB, advance width, geometry comparison, editing and undo are intentionally disabled rather than simulated.");
    panel.append(
      this.card("Sequence tester", [field("Custom sequence", seq), field("Sequence length", length), preview, el("div", { class: "sl-row" }, [button("Uppercase", () => { seq.value = "HOHOOH"; update(); }, true), button("Lowercase", () => { seq.value = "nonoon"; update(); }, true), button("Common", () => { seq.value = "Hamburgefontsiv"; update(); }, true)])], true),
      this.card("Analysis", [suggestions, metricNote])
    );
  }
  renderLanguage() {
    const panel = this.panels.get("Language"); panel.replaceChildren();
    const selector = el("select", { class: "sl-input", multiple: "multiple", size: "7", "aria-label": "Select languages" });
    for (const [code, data] of Object.entries(LANGUAGES)) selector.append(el("option", { value: code, text: `${data.name} (${code})` }));
    selector.querySelector('option[value="en"]').selected = true;
    const results = el("div", { class: "sl-result-list" });
    const coverage = el("div", { class: "sl-row" });
    const sample = el("div", { class: "sl-preview" });
    const run = () => {
      const codes = [...selector.selectedOptions].map((o) => o.value);
      const required = getRequiredCharacters(codes);
      const supported = required.filter((char) => this.hasGlyph(char));
      const missing = required.filter((char) => !this.hasGlyph(char));
      const pct = required.length ? Math.round(supported.length / required.length * 100) : 0;
      coverage.replaceChildren(el("strong", { text: `${pct}%` }), el("div", { class: "sl-bar" }, [el("i", { style: `width:${pct}%` })]), el("span", { class: "sl-muted", text: `${supported.length}/${required.length} unique characters` }));
      results.replaceChildren(el("div", { class: "sl-ok", text: `Supported (${supported.length}): ${supported.join(" ") || "none"}` }), el("div", { class: "sl-missing", text: `Missing (${missing.length}): ${missing.join(" ") || "none"}` }));
      const categories = Object.entries(CATEGORY_SETS).map(([name, chars]) => {
        const group = uniqueChars(chars);
        const absent = group.filter((char) => !this.hasGlyph(char));
        return `${name}: ${group.length - absent.length}/${group.length} present`;
      });
      results.append(el("div", { class: "sl-muted", text: categories.join(" · ") }));
      sample.textContent = getSampleText(codes) || "Select one or more languages.";
    };
    selector.addEventListener("change", run);
    panel.append(this.card("Language presets", [selector, button("Analyze coverage", run), coverage, results], true), this.card("Sample text", [sample]));
    run();
  }
  renderSpecimen() {
    const panel = this.panels.get("Specimen"); panel.replaceChildren();
    const preset = selectInput([["mixed", "Mixed specimen"], ["uppercase", "Uppercase"], ["lowercase", "Lowercase"], ["round", "Round forms"], ["punctuation", "Punctuation"]], "mixed");
    const text = el("textarea", { class: "sl-input", rows: "3" }); text.value = PRESETS.mixed;
    const size = el("input", { class: "sl-input", type: "range", min: "16", max: "96", value: "40" });
    const leading = el("input", { class: "sl-input", type: "range", min: "0.9", max: "2", step: "0.05", value: "1.2" });
    const tracking = el("input", { class: "sl-input", type: "range", min: "-2", max: "12", step: "0.5", value: "0" });
    const preview = el("div", { class: "sl-preview" });
    const update = () => { preview.textContent = text.value; preview.style.fontSize = `${size.value}px`; preview.style.lineHeight = leading.value; preview.style.letterSpacing = `${tracking.value}px`; };
    for (const control of [text, size, leading, tracking]) control.addEventListener("input", update);
    preset.addEventListener("change", () => { text.value = PRESETS[preset.value]; update(); });
    panel.append(this.card("Specimen controls", [field("Preset", preset), field("Text", text), el("div", { class: "sl-row" }, [field("Size", size), field("Line height", leading), field("Tracking", tracking)])], true), this.card("Live text preview", [preview, this.message("Preview uses the browser's serif fallback. The verified plugin panel API example does not expose an active-font CSS face or outline renderer, so this is not represented as an active-font specimen.")], true));
    update();
  }
  renderKerning() {
    const panel = this.panels.get("Kerning"); panel.replaceChildren();
    const pairInput = textInput("AV", "Two glyphs");
    const value = el("input", { class: "sl-input", type: "number", min: "-500", max: "500", step: "1", value: "-80" });
    const preview = el("div", { class: "sl-preview" });
    const update = () => { preview.replaceChildren(this.renderGlyphRow(pairInput.value)); };
    pairInput.addEventListener("input", update); update();
    const pairList = el("div", { class: "sl-row" });
    for (const pair of COMMON_PAIRS) pairList.append(button(pair, () => { pairInput.value = pair; update(); }, true));
    const exportButton = button("Export .fea", () => {
      const pair = pairInput.value.trim();
      if ([...pair].length !== 2 || ![...pair].every((c) => this.hasGlyph(c))) {
        this.status.textContent = "Export blocked: enter exactly two characters that exist in the active font cmap."; return;
      }
      const left = this.glyphNameFor(pair[0]); const right = this.glyphNameFor(pair[1]);
      const fea = `feature kern {\n  pos ${left} ${right} ${Number(value.value) || 0};\n} kern;\n`;
      const blob = new Blob([fea], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob); const a = el("a", { href: url, download: "spacing-lab-kerning.fea" });
      document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      this.status.textContent = "Exported a manual .fea pair rule. The value is user-entered, not an optical-analysis result.";
    });
    panel.append(this.card("Pair tester", [field("Pair", pairInput), pairList, preview, field("Manual value (font units)", value), exportButton], true), this.card("Suggestion method", [this.message("Heuristic placeholder: pair names are preloaded, but geometry-based suggestions are not computed because glyph outlines and per-glyph metrics are not exposed by the verified panel API surface used here."), this.message("No direct kerning edit is performed. Export creates a feature-code snippet only.")]));
  }
}
