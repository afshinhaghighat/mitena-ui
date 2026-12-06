// url=https://www.figma.com/design/REPLACE_FILE_KEY/Mitena-UI?node-id=REPLACE_NODE_ID
// source=packages/react/src/Skeleton.tsx
// component=Skeleton
// Generated from @mitena-ui/registry (mitena/skeleton). Do not edit; run `mitena-registry codeconnect`.
// UNRESOLVED: add this component's node to figma-links.json before publishing.
import figma from "figma";

const instance = figma.selectedInstance;
const shape = instance.getEnum("Shape", {"Text":"text","Rect":"rect","Circle":"circle"});

export default {
  example: figma.code`<Skeleton${figma.helpers.react.renderProp("shape", shape)} />`,
  imports: ["import { Skeleton } from \"@mitena-ui/react\""],
  id: "mitena/skeleton",
  metadata: { nestable: true },
};
