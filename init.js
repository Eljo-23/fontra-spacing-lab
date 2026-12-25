import FontraSpacingLabPanel from "./core.js";

export function start(editorController, pluginPath) {
  FontraSpacingLabPanel.prototype.iconPath = `${pluginPath}/icon.svg`;
  const tagName = "fontra-spacing-lab-panel";
  if (!customElements.get(tagName)) {
    customElements.define(tagName, FontraSpacingLabPanel);
  }
  editorController.addSidebarPanel(new FontraSpacingLabPanel(editorController), "right");
}
