// url=https://www.figma.com/design/REPLACE_FILE_KEY/Motifspan-UI?node-id=REPLACE_NODE_ID
// source=packages/react/src/Button.tsx
// component=Button
// Generated from @motifspan/registry (motifspan/button). Do not edit; run `motifspan-registry codeconnect`.
// UNRESOLVED: add this component's node to figma-links.json before publishing.
import figma from "figma";

const instance = figma.selectedInstance;
const intent = instance.getEnum("Intent", {"Primary":"primary","Secondary":"secondary","Ghost":"ghost","Danger":"danger"});
const size = instance.getEnum("Size", {"Small":"sm","Medium":"md","Large":"lg"});
const children = instance.getString("Label");
const loading = instance.getBoolean("Loading");
const disabled = instance.getBoolean("Disabled");

export default {
  example: figma.code`<Button${figma.helpers.react.renderProp("intent", intent)}${figma.helpers.react.renderProp("size", size)}${figma.helpers.react.renderProp("loading", loading)}${figma.helpers.react.renderProp("disabled", disabled)}>${children}</Button>`,
  imports: ["import { Button } from \"@motifspan/react\""],
  id: "motifspan/button",
  metadata: { nestable: true },
};
