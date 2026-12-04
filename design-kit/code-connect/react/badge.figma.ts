// url=https://www.figma.com/design/REPLACE_FILE_KEY/Motifspan-UI?node-id=REPLACE_NODE_ID
// source=packages/react/src/Badge.tsx
// component=Badge
// Generated from @motifspan/registry (motifspan/badge). Do not edit; run `motifspan-registry codeconnect`.
// UNRESOLVED: add this component's node to figma-links.json before publishing.
import figma from "figma";

const instance = figma.selectedInstance;
const tone = instance.getEnum("Tone", {"Neutral":"neutral","Brand":"brand","Accent":"accent","Success":"success","Warning":"warning","Danger":"danger","Info":"info"});
const children = instance.getString("Label");

export default {
  example: figma.code`<Badge${figma.helpers.react.renderProp("tone", tone)}>${children}</Badge>`,
  imports: ["import { Badge } from \"@motifspan/react\""],
  id: "motifspan/badge",
  metadata: { nestable: true },
};
