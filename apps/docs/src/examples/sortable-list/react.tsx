import { SortableList } from "@mitena-ui/integrations/react";
import { Badge } from "@mitena-ui/react";
import { useState } from "react";

const initial = [
  { id: "design", title: "Design review", owner: "Ana" },
  { id: "qa", title: "QA pass", owner: "Ben" },
  { id: "docs", title: "Update docs", owner: "Chloé" },
  { id: "changelog", title: "Write changelog", owner: "Dev" },
  { id: "release", title: "Tag the release", owner: "Ana" },
];

export default function Example() {
  const [tasks, setTasks] = useState(initial);
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 420 }}>
      <SortableList
        label="Release checklist"
        items={tasks}
        getId={(t) => t.id}
        getLabel={(t) => t.title}
        onReorder={setTasks}
        renderItem={(t, i) => (
          <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "space-between" }}>
            <span>{i + 1}. {t.title}</span>
            <Badge tone="neutral">{t.owner}</Badge>
          </span>
        )}
      />
      <p className="mi-text-muted" style={{ margin: 0, fontSize: 13 }}>
        Drag a handle, or focus it and press Space, the arrow keys, then Space again.
      </p>
    </div>
  );
}
