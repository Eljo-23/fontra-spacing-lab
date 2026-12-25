# Fontra Spacing Lab

Version: 0.1.4  
Target: Fontra 2026.12.0 or newer (local JavaScript plugin architecture)

A compact sidebar workspace for glyph-sequence checks, cmap-based language coverage, specimen text exploration, and manual kerning feature export.

## Install

**Important:** extract the ZIP first. The folder you add to Fontra Pak must be the `fontra-spacing-lab` folder itself, with `plugin.json` directly inside it. Do not point Fontra at the ZIP or at its parent folder.

1. Download and extract `Fontra-Spacing-Lab.zip`.
2. In Fontra Pak, open Preferences and locate the local plugins folder setting. Put the extracted `fontra-spacing-lab` directory in that folder.
3. Restart Fontra Pak, or reload the Fontra browser client if your build supports plugin reload.
4. Open a font project. Find **Fontra Spacing Lab** in the right sidebar panels.

For source/development builds, use the Fontra local plugin directory documented by your installed build. Plugin entry point is `plugin.json` → `init.js` → exported `start()`.

## Included workspaces

- **Reference:** custom glyph sequences and cmap existence checks; sandbox-only sidebearing inputs.
- **Spacing:** custom sequence tester and uppercase/lowercase/common sequence presets.
- **Language:** multi-select language presets and character coverage analysis grouped by broad character classes.
- **Specimen:** editable sample text, preset strings, font size, line height, and tracking controls.
- **Kerning:** common pair picker, manual value field, and `.fea` pair-rule export.
- **Themes:** Light, Dark, and System, applied immediately.

## Verified integration surface

The plugin follows the current Fontra local plugin manifest and sidebar-panel pattern demonstrated by the official `fontra-reference-font` plugin: `Panel` from `fontra/editor/panel.js`, `getContentElement()`, `customElements.define()`, and `editorController.addSidebarPanel(panel, "right")`. It reads `editorController.fontController.glyphMap`, a property used by the same working plugin.

## Deliberate limitations

This release does **not** claim full spacing/kerning editing or optical analysis. The verified public plugin example used as its integration reference exposes glyph-map access but does not establish documented methods for fetching arbitrary glyph outline/metric data, changing sidebearings, updating kerning, or invoking undo transactions. Therefore:

- LSB, RSB, advance width, outlines, and geometry comparisons are not fabricated.
- Sidebearing inputs are local test values and do not mutate the font.
- Spacing adjustments are not written to glyphs.
- Kerning values are manually entered; no geometry-based suggestion engine is claimed.
- Kerning export writes a `.fea` snippet only; it does not change the font's feature table.
- Specimen preview uses a browser serif fallback, not the active Fontra font.
- Language results are practical character-cmap coverage checks, not Monotype/MyFonts certification.

## Layout

The tab strip and panel viewport scroll horizontally (`overflow-x: auto; overflow-y: hidden`). Only the selected tab panel is displayed. Panels use intrinsic width and horizontal cards; there is no intentionally added vertical scrolling region.

## Development checks

Run the included static checks from this directory:

```sh
node --check init.js
node --check core.js
node --check languages.js
```

A browser/Fontra Pak integration test is still required for the target installation. This package has not been launched inside a Fontra instance in this build environment, so it is not marked as Fontra-integration-tested.

## References

- Fontra plugin mechanism: https://github.com/fontra/fontra/blob/main/docs/plugin-structure.md
- Working sidebar plugin example: https://github.com/fontra/fontra-reference-font
- Fontra Pak releases: https://github.com/fontra/fontra-pak/releases


## 0.1.1 loading fix

- Set `iconPath` on the instantiated panel, avoiding a class-field/prototype overwrite.
- Validate the sidebar registration API before registering.
- Emit a clear console message on successful registration and a detailed error on failure.

If the panel still does not appear, inspect the Fontra browser developer console for the `Fontra Spacing Lab failed to register` message and share the complete error.

## 0.1.2 layout correction

- Inactive workspaces are hidden with the native `hidden` attribute, not CSS classes alone.
- Sidebar root and viewport now constrain vertical overflow; both tab strip and workspace viewport explicitly support horizontal scrolling.
- High-contrast light/dark colors are defined directly to avoid washed-out inherited theme tokens.
- Theme preference storage is guarded for embedded browser contexts.


## 0.1.3 responsive layout correction

- Replaced the workspace-wide horizontal flex row with a responsive grid so cards and controls retain their natural form layout in narrow sidebars.
- Removed horizontal scrolling from the entire workspace viewport; horizontal scrolling is limited to tab navigation and glyph preview strips.
- Made language selection full-width and constrained its native multi-select height.
- Made fields and control rows wrap instead of forcing all controls into one horizontal line.
- Added operating-system dark-mode rules for the System theme.
- Reset the workspace viewport to the top when changing tabs.


Version 0.1.4 layout correction: tab navigation is unchanged. The active category content viewport now scrolls horizontally; category cards keep a stable readable width and controls/lists retain their natural internal layout. Vertical scrolling is disabled in the plugin content viewport.
