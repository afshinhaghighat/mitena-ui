import { IconButton, UploadItem, UploadList } from "@mitena-ui/react";

const X = () => (
  <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
  </svg>
);

export default function Example() {
  return (
    <UploadList aria-label="Uploads" style={{ maxWidth: 480 }}>
      <UploadItem name="brand-guidelines.pdf" size="4.2 MB" progress={68} action={<IconButton label="Cancel upload" size="sm" variant="ghost"><X /></IconButton>} />
      <UploadItem name="hero-photo.jpg" size="1.8 MB" state="complete" />
      <UploadItem name="footage-raw.mov" state="error" error="File is larger than the 500 MB limit." />
    </UploadList>
  );
}
