import { IconButton } from "@mitena-ui/react";
import { Heart, Settings, Trash2 } from "lucide-react";

export default function Example() {
  return (
    <div className="mi-inline" data-gap="2">
      <IconButton label="Add to favourites">
        <Heart />
      </IconButton>
      <IconButton label="Settings" intent="secondary">
        <Settings />
      </IconButton>
      <IconButton label="Delete" intent="danger" size="sm">
        <Trash2 />
      </IconButton>
    </div>
  );
}
