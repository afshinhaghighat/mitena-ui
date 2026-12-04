// url=https://www.figma.com/design/REPLACE_FILE_KEY/Motifspan-UI?node-id=REPLACE_NODE_ID
// source=packages/react/src/IconButton.tsx
// component=IconButton
// Generated from @motifspan/registry (motifspan/icon-button). Do not edit; run `motifspan-registry codeconnect`.
// UNRESOLVED: add this component's node to figma-links.json before publishing.
import figma from "figma";

const instance = figma.selectedInstance;
const intent = instance.getEnum("Intent", {"Primary":"primary","Secondary":"secondary","Ghost":"ghost","Danger":"danger"});
const size = instance.getEnum("Size", {"Small":"sm","Medium":"md","Large":"lg"});

export default {
  example: figma.code`<IconButton${figma.helpers.react.renderProp("intent", intent)}${figma.helpers.react.renderProp("size", size)} />`,
  imports: ["import { IconButton } from \"@motifspan/react\""],
  id: "motifspan/icon-button",
  metadata: { nestable: true },
};
