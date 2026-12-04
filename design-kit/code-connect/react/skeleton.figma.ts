// url=https://www.figma.com/design/REPLACE_FILE_KEY/Motifspan-UI?node-id=REPLACE_NODE_ID
// source=packages/react/src/Skeleton.tsx
// component=Skeleton
// Generated from @motifspan/registry (motifspan/skeleton). Do not edit; run `motifspan-registry codeconnect`.
// UNRESOLVED: add this component's node to figma-links.json before publishing.
import figma from "figma";

const instance = figma.selectedInstance;
const shape = instance.getEnum("Shape", {"Text":"text","Rect":"rect","Circle":"circle"});

export default {
  example: figma.code`<Skeleton${figma.helpers.react.renderProp("shape", shape)} />`,
  imports: ["import { Skeleton } from \"@motifspan/react\""],
  id: "motifspan/skeleton",
  metadata: { nestable: true },
};
