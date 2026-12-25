import FontraSpacingLabPanel from "./core.js";

const PANEL_TAG = "fontra-spacing-lab-panel";

export function start(editorController, pluginPath, fontraModules) {
  try {
    if (!editorController || typeof editorController.addSidebarPanel !== "function") {
      throw new Error("Fontra Spacing Lab: editorController.addSidebarPanel() is unavailable.");
    }

    if (!customElements.get(PANEL_TAG)) {
      customElements.define(PANEL_TAG, FontraSpacingLabPanel);
    }

    const panel = new FontraSpacingLabPanel(editorController);
    // Set the icon on the instance. A class field would otherwise override a prototype value.
    if (pluginPath) panel.iconPath = `${pluginPath}/icon.svg`;
    editorController.addSidebarPanel(panel, "right");
    console.info("Fontra Spacing Lab loaded and registered in the right sidebar.");
  } catch (error) {
    console.error("Fontra Spacing Lab failed to register:", error);
    throw error;
  }
}
