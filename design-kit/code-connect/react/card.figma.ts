// url=https://www.figma.com/design/REPLACE_FILE_KEY/Motifspan-UI?node-id=REPLACE_NODE_ID
// source=packages/react/src/Card.tsx
// component=Card
// Generated from @motifspan/registry (motifspan/card). Do not edit; run `motifspan-registry codeconnect`.
// UNRESOLVED: add this component's node to figma-links.json before publishing.
import figma from "figma";

const instance = figma.selectedInstance;
const variant = instance.getEnum("Variant", {"Raised":"raised","Outlined":"outlined","Sunken":"sunken"});
const padding = instance.getEnum("Padding", {"None":"none","Small":"sm","Medium":"md","Large":"lg"});

export default {
  example: figma.code`<Card${figma.helpers.react.renderProp("variant", variant)}${figma.helpers.react.renderProp("padding", padding)} />`,
  imports: ["import { Card } from \"@motifspan/react\""],
  id: "motifspan/card",
  metadata: { nestable: true },
};
