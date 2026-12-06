// url=https://www.figma.com/design/REPLACE_FILE_KEY/Mitena-UI?node-id=REPLACE_NODE_ID
// source=packages/react/src/Dialog.tsx
// component=Dialog
// Generated from @mitena-ui/registry (mitena/dialog). Do not edit; run `mitena-registry codeconnect`.
// UNRESOLVED: add this component's node to figma-links.json before publishing.
import figma from "figma";

const instance = figma.selectedInstance;
const size = instance.getEnum("Size", {"Small":"sm","Medium":"md","Large":"lg"});
const placement = instance.getEnum("Placement", {"Center":"center","End":"end","Start":"start"});
const title = instance.getString("Title");
const description = instance.getString("Description");

export default {
  example: figma.code`<Dialog${figma.helpers.react.renderProp("size", size)}${figma.helpers.react.renderProp("placement", placement)}${figma.helpers.react.renderProp("title", title)}${figma.helpers.react.renderProp("description", description)} />`,
  imports: ["import { Dialog } from \"@mitena-ui/react\""],
  id: "mitena/dialog",
  metadata: { nestable: true },
};
