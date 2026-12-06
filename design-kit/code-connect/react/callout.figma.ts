// url=https://www.figma.com/design/REPLACE_FILE_KEY/Mitena-UI?node-id=REPLACE_NODE_ID
// source=packages/react/src/Callout.tsx
// component=Callout
// Generated from @mitena-ui/registry (mitena/callout). Do not edit; run `mitena-registry codeconnect`.
// UNRESOLVED: add this component's node to figma-links.json before publishing.
import figma from "figma";

const instance = figma.selectedInstance;
const tone = instance.getEnum("Tone", {"Info":"info","Success":"success","Warning":"warning","Danger":"danger","Neutral":"neutral"});
const title = instance.getString("Title");

export default {
  example: figma.code`<Callout${figma.helpers.react.renderProp("tone", tone)}${figma.helpers.react.renderProp("title", title)} />`,
  imports: ["import { Callout } from \"@mitena-ui/react\""],
  id: "mitena/callout",
  metadata: { nestable: true },
};
