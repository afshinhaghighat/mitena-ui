import { IconButton, UploadItem, UploadList } from "@mitena-ui/react";
import { X } from "lucide-react";


export default function Example() {
  return (
    <UploadList aria-label="Uploads" style={{ maxWidth: 480 }}>
      <UploadItem name="brand-guidelines.pdf" size="4.2 MB" progress={68} action={<IconButton label="Cancel upload" size="sm" intent="ghost"><X /></IconButton>} />
      <UploadItem name="hero-photo.jpg" size="1.8 MB" state="complete" />
      <UploadItem name="footage-raw.mov" state="error" error="File is larger than the 500 MB limit." />
    </UploadList>
  );
}
