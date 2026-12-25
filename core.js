/**
 * Core font-data adapter, spacing metrics analyzer, and heuristic kerning engine.
 *
 * IMPORTANT: Because Fontra's plugin SDK evolves rapidly, every host API call
 * is guarded behind feature detection. Adapt `FontraAdapter` method bindings
 * if your installed Fontra version exposes different controller/font methods.
 */

export const COMMON_SPACING_STRINGS = [
  "HHHOOO",
  "nnnnoooo",
  "HOHOHO",
  "nonono",
  "HHnnoo",
  "Hamburgefonts",
  "adhesion",
  "minimum",
];

export const COMMON_KERNING_PAIRS = [
  "AV",
  "AW",
  "AT",
  "To",
  "Ta",
  "VA",
  "WA",
  "Yo",
  "LT",
  "LV",
  "PA",
  "FA",
  "Ye",
  "Te",
];

export const SPECIMEN_PRESETS = {
  editorial: "Hamburgefonts — Good spacing is invisible until it breaks.",
  uppercase: "TYPOGRAPHY SPACING LAB ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "minimum adhesion spacing laboratory abcdefghijklmnopqrstuvwxyz",
  numerals: "0123456789  12:45  $1,234.56  (78.9%)  2026-12-25",
  mixed: "AVATAR To-do WAKE Yo! (H-O / n-o) 100% crisp & balanced.",
};

/**
 * Defensive adapter around whatever Fontra passes to the plugin init function.
 */
export class FontraAdapter {
  constructor(context = {}) {
    this.context = context || {};
    this.undoStack = new Map();
  }

  getFontController() {
    return (
      this.context.fontController ||
      this.context.controller ||
      this.context.editor?.fontController ||
      null
    );
  }

  /**
   * Return whether a live Fontra font controller appears to be attached.
   */
  isConnected() {
    return Boolean(this.getFontController());
  }

  /**
   * Collect available Unicode characters from the active font if supported.
   * Returns a Set of single-character strings.
   */
  getAvailableCharacters() {
    const fc = this.getFontController();
    const chars = new Set();
    if (!fc) return chars;

    const cmap = fc.characterMap || fc.font?.characterMap;
    if (cmap && typeof cmap === "object") {
      for (const codePoint of Object.keys(cmap)) {
        const num = Number(codePoint);
        if (Number.isFinite(num) && num > 0) {
          try {
            chars.add(String.fromCodePoint(num));
          } catch {
            // Skip invalid code points
          }
        }
      }
    }
    return chars;
  }

  /**
   * Read basic glyph metrics (lsb, rsb, width). Returns null when unavailable.
   */
  getGlyphMetrics(charOrName) {
    const fc = this.getFontController();
    if (!fc || !charOrName) return null;

    // Resolve glyph name via character map if single character
    let glyphName = charOrName;
    if (charOrName.length === 1 && fc.characterMap) {
      const cp = charOrName.codePointAt(0);
      glyphName = fc.characterMap[cp] || fc.characterMap[String(cp)] || charOrName;
    }

    const glyph = fc.glyphs?.[glyphName] || fc.getGlyph?.(glyphName);
    if (!glyph) return null;

    const width = Number(glyph.xAdvance ?? glyph.width ?? 0);
    const lsb = Number(glyph.lsb ?? glyph.leftSidebearing ?? glyph.xMin ?? 0);
    const rsb =
      glyph.rsb !== undefined
        ? Number(glyph.rsb)
        : glyph.rightSidebearing !== undefined
          ? Number(glyph.rightSidebearing)
          : width - Number(glyph.xMax ?? width);

    return {
      glyphName,
      lsb: round1(lsb),
      rsb: round1(rsb),
      width: round1(width),
    };
  }

  /**
   * Attempt to apply updated sidebearings through an exposed Fontra edit method.
   * Preserves original metrics for undo when a write API is available.
   */
  applySidebearings(charOrName, newLsb, newRsb) {
    const fc = this.getFontController();
    if (!fc || typeof fc.editGlyph !== "function") {
      return {
        ok: false,
        reason:
          "Read-only in this environment: no verified Fontra glyph edit method (e.g. editGlyph) was exposed on the plugin context.",
      };
    }

    const current = this.getGlyphMetrics(charOrName);
    if (!current) {
      return { ok: false, reason: `Glyph "${charOrName}" is not available in the active font.` };
    }

    const lsbVal = Number(newLsb);
    const rsbVal = Number(newRsb);
    if (!Number.isFinite(lsbVal) || !Number.isFinite(rsbVal)) {
      return { ok: false, reason: "Sidebearing values must be valid numbers." };
    }

    const key = current.glyphName;
    if (!this.undoStack.has(key)) {
      this.undoStack.set(key, []);
    }
    this.undoStack.get(key).push({ lsb: current.lsb, rsb: current.rsb, width: current.width });

    const deltaL = lsbVal - current.lsb;
    const deltaR = rsbVal - current.rsb;
    const nextWidth = current.width + deltaL + deltaR;

    try {
      fc.editGlyph(current.glyphName, (glyph) => {
        glyph.lsb = lsbVal;
        glyph.rsb = rsbVal;
        glyph.xAdvance = nextWidth;
      });
      return { ok: true, lsb: lsbVal, rsb: rsbVal, width: nextWidth };
    } catch (err) {
      return { ok: false, reason: err?.message || "Fontra rejected the edit operation." };
    }
  }

  /**
   * Return the active font family name for specimen preview if exposed.
   */
  getActiveFontFamily() {
    const fc = this.getFontController();
    return fc?.fontInfo?.familyName || fc?.familyName || null;
  }
}

/**
 * Analyze spacing consistency across a sequence of characters.
 */
export function analyzeSequence(sequence, adapter, overrides = {}) {
  const chars = [...(sequence || "")];
  const rows = chars.map((ch) => {
    const base = adapter.getGlyphMetrics(ch);
    const ov = overrides[ch];
    const lsb = ov?.lsb ?? base?.lsb ?? 50;
    const rsb = ov?.rsb ?? base?.rsb ?? 50;
    const width = base ? round1(base.width + (lsb - base.lsb) + (rsb - base.rsb)) : round1(lsb + rsb + 500);
    return {
      char: ch,
      glyphName: base?.glyphName || ch,
      lsb,
      rsb,
      width,
      source: base ? "font" : "estimated",
    };
  });

  if (rows.length === 0) {
    return { rows, avgLsb: 0, avgRsb: 0, avgWidth: 0, spreadLsb: 0, spreadRsb: 0, suggestions: [] };
  }

  const avgLsb = round1(rows.reduce((s, r) => s + r.lsb, 0) / rows.length);
  const avgRsb = round1(rows.reduce((s, r) => s + r.rsb, 0) / rows.length);
  const avgWidth = round1(rows.reduce((s, r) => s + r.width, 0) / rows.length);
  const spreadLsb = round1(Math.max(...rows.map((r) => r.lsb)) - Math.min(...rows.map((r) => r.lsb)));
  const spreadRsb = round1(Math.max(...rows.map((r) => r.rsb)) - Math.min(...rows.map((r) => r.rsb)));

  const suggestions = rows
    .filter((r) => Math.abs(r.lsb - avgLsb) > 15 || Math.abs(r.rsb - avgRsb) > 15)
    .map((r) => ({
      char: r.char,
      message: `${r.char}: consider nudging LSB toward ${avgLsb} (Δ${round1(avgLsb - r.lsb)}) / RSB toward ${avgRsb} (Δ${round1(avgRsb - r.rsb)})`,
    }));

  return { rows, avgLsb, avgRsb, avgWidth, spreadLsb, spreadRsb, suggestions };
}

/**
 * Heuristic kerning suggestion (NOT optical kerning analysis).
 * Uses character shape class pairings and optional metric variance.
 */
export function suggestHeuristicKern(pair, adapter) {
  if (!pair || pair.length < 2) return 0;
  const [a, b] = [...pair];
  const presetTable = {
    AV: -55,
    AW: -50,
    AT: -50,
    To: -45,
    Ta: -45,
    Te: -40,
    VA: -55,
    WA: -50,
    Yo: -55,
    Ye: -45,
    LT: -50,
    LV: -50,
    PA: -45,
    FA: -45,
  };
  if (pair in presetTable) return presetTable[pair];

  const mA = adapter?.getGlyphMetrics(a);
  const mB = adapter?.getGlyphMetrics(b);
  if (mA && mB) {
    const gap = mA.rsb + mB.lsb;
    if (gap > 140) return -Math.min(60, Math.round((gap - 120) * 0.5));
  }
  return 0;
}

/**
 * Export kerning pairs as OpenType feature (.fea) syntax.
 */
export function generateFeaKerning(pairsMap) {
  const lines = [
    "# Generated by Fontra Spacing Lab",
    "# Heuristic kerning suggestions — review optically before production use.",
    "feature kern {",
  ];

  const entries = Object.entries(pairsMap).filter(([, val]) => Number(val) !== 0);
  if (entries.length === 0) {
    lines.push("  # No non-zero kerning pairs defined.");
  } else {
    for (const [pair, val] of entries) {
      const [l, r] = [...pair];
      if (!l || !r) continue;
      lines.push(`  pos ${escapeGlyphName(l)} ${escapeGlyphName(r)} ${Math.round(Number(val))};`);
    }
  }

  lines.push("} kern;");
  return lines.join("\n");
}

function escapeGlyphName(ch) {
  if (/^[A-Za-z0-9._-]+$/.test(ch)) return ch;
  return `uni${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;
}

function round1(num) {
  return Math.round(num * 10) / 10;
}