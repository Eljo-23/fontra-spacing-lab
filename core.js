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

  static styles = `
    :host { display:block; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; }
    .sidebar-spacing-lab { width:100%; height:100%; min-width:0; min-height:0; display:flex; flex-direction:column; overflow:hidden; color:#202124; background:#fff; box-sizing:border-box; font:12px/1.4 var(--fontra-ui-font, Arial, sans-serif); }
    .sidebar-spacing-lab[data-theme=dark] { color:#f1f3f4; background:#202124; }
    .sidebar-spacing-lab * { box-sizing:border-box; }
    .sl-toolbar { display:flex; align-items:center; gap:5px; padding:6px; border-bottom:1px solid #c8c8c8; flex:0 0 auto; min-width:0; }
    [data-theme=dark] .sl-toolbar { border-color:#555; }
    .sl-tabs { display:flex; flex:1 1 auto; min-width:0; overflow-x:auto!important; overflow-y:hidden!important; scrollbar-width:thin; gap:3px; white-space:nowrap; }
    .sl-tab { flex:0 0 auto; border:1px solid #b8b8b8; border-radius:4px; background:#f5f5f5; color:#202124; padding:5px 7px; cursor:pointer; white-space:nowrap; font:inherit; }
    [data-theme=dark] .sl-tab { background:#303134; color:#f1f3f4; border-color:#666; }
    .sl-tab[aria-selected=true] { background:#dce5ff; border-color:#526fc5; color:#172b59; font-weight:650; }
    [data-theme=dark] .sl-tab[aria-selected=true] { background:#394b75; color:#fff; }
    .sl-theme { width:72px; flex:0 0 72px; min-width:0; }
    /* Workspace cards use a responsive natural layout. Horizontal scrolling is
       reserved for tab navigation and explicitly wide specimen/glyph previews. */
    .sl-viewport { display:block; width:100%; min-width:0; min-height:0; flex:1 1 auto; overflow-x:auto; overflow-y:hidden; overscroll-behavior-x:contain; }
    .sl-panel { display:flex; flex-flow:row nowrap; width:max-content; min-width:100%; max-width:none; min-height:0; padding:8px; gap:8px; align-items:flex-start; }
    .sl-panel[hidden] { display:none!important; }
    .sl-card { flex:0 0 260px; width:260px; min-width:260px; max-width:260px; border:1px solid #c8c8c8; border-radius:6px; padding:8px; background:#fff; color:#202124; }
    [data-theme=dark] .sl-card { background:#292a2d; border-color:#555; color:#f1f3f4; }
    .sl-card.wide { flex-basis:320px; width:320px; min-width:320px; max-width:320px; }
    .sl-card h3 { margin:0 0 7px; font-size:12px; font-weight:650; }
    .sl-row { display:flex; align-items:center; gap:7px; flex-wrap:wrap; min-width:0; margin:5px 0; }
    .sl-row > * { flex:1 1 110px; min-width:0; }
    .sl-field { display:flex; flex:1 1 120px; flex-direction:column; gap:3px; min-width:0; color:inherit; }
    .sl-input { display:block; width:100%; min-width:0; max-width:100%; border:1px solid #aaa; border-radius:4px; padding:5px 6px; background:#fff; color:#202124; font:inherit; }
    .sl-language-select { width:100%; min-width:0; height:132px; padding:5px; }
    [data-theme=dark] .sl-input { background:#35363a; color:#fff; border-color:#666; }
    .sl-input[type=number] { width:78px; }
    .sl-input[type=range] { width:120px; }
    .sl-button { border:1px solid #526fc5; background:#526fc5; color:white; border-radius:5px; padding:5px 9px; cursor:pointer; white-space:nowrap; font:inherit; }
    .sl-button.secondary { background:transparent; color:inherit; border-color:#aaa; }
    .sl-muted { color:#5f6368; }
    [data-theme=dark] .sl-muted { color:#bdc1c6; }
    .sl-preview { border:1px dashed #aaa; border-radius:5px; padding:10px; width:100%; min-width:0; max-width:100%; min-height:54px; white-space:pre-wrap; overflow-wrap:anywhere; font-family:serif; }
    .sl-glyphs { display:flex; gap:5px; flex-wrap:nowrap; align-items:center; min-width:0; max-width:100%; min-height:60px; overflow-x:auto; overflow-y:hidden; }
    .sl-glyph { display:flex; flex-direction:column; align-items:center; justify-content:center; min-width:38px; padding:5px; border:1px solid #ccc; border-radius:4px; font:28px/1.2 serif; }
    .sl-glyph small { font:9px/1.2 monospace; color:#666; }
    .sl-result { max-width:100%; white-space:normal; overflow-wrap:anywhere; }
    .sl-result-list { display:flex; flex-direction:column; gap:3px; max-height:none; }
    .sl-ok { color:#18753c; } .sl-missing { color:#b3261e; }
    .sl-bar { height:7px; background:#ddd; border-radius:9px; overflow:hidden; min-width:120px; }
    .sl-bar > i { display:block; height:100%; background:#526fc5; }
    .sl-code { font:11px/1.5 ui-monospace,monospace; white-space:pre; }
    .sl-status { padding:5px 8px; border-top:1px solid #c8c8c8; color:#5f6368; flex:0 0 auto; font-size:10px; }
    [data-theme=dark] .sl-status { border-color:#555; color:#bdc1c6; }
    @media (prefers-color-scheme:dark) {
      .sidebar-spacing-lab[data-theme=system] { color:#f1f3f4; background:#202124; }
      .sidebar-spacing-lab[data-theme=system] .sl-card { background:#292a2d; border-color:#555; color:#f1f3f4; }
      .sidebar-spacing-lab[data-theme=system] .sl-input { background:#35363a; color:#fff; border-color:#666; }
      .sidebar-spacing-lab[data-theme=system] .sl-tab { background:#303134; color:#f1f3f4; border-color:#666; }
      .sidebar-spacing-lab[data-theme=system] .sl-tab[aria-selected=true] { background:#394b75; color:#fff; }
      .sidebar-spacing-lab[data-theme=system] .sl-muted { color:#bdc1c6; }
    }
  `;

  constructor(editorController) {
    super(editorController);
    this.editorController = editorController;
    this.activeTab = "Reference";
    try { this.theme = localStorage.getItem("fontra-spacing-lab-theme") || "system"; } catch { this.theme = "system"; }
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
    const root = el("div", { class: "sidebar-spacing-lab", "data-theme": this.theme, style: "display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;" });
    this.root = root;
    const tabs = el("nav", { class: "sl-tabs", role: "tablist", "aria-label": "Spacing Lab workspaces", style: "display:flex;flex:1 1 auto;min-width:0;overflow-x:auto;overflow-y:hidden;white-space:nowrap;" });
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
      const panel = el("section", { class: "sl-panel", role: "tabpanel", "aria-label": tab, hidden: tab !== this.activeTab });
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
    for (const [name, panel] of this.panels) panel.hidden = name !== tab;
    for (const [name, buttonNode] of this.tabButtons) buttonNode.setAttribute("aria-selected", String(name === tab));
    if (this.viewport) this.viewport.scrollTop = 0;
  }
  setTheme(theme) {
    this.theme = theme;
    this.root.dataset.theme = theme;
    try { localStorage.setItem("fontra-spacing-lab-theme", theme); } catch { /* storage may be unavailable in embedded contexts */ }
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
    const selector = el("select", { class: "sl-input sl-language-select", multiple: "multiple", size: "7", "aria-label": "Select languages" });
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
