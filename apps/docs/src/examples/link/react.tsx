import { Link, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={3}>
      <p>Read the <Link href="#theming">theming guide</Link> before building a brand.</p>
      <p><Link href="#changelog" variant="subtle">Subtle link</Link> · <Link href="#plain" variant="plain">Plain until hover</Link> · <Link href="#muted" variant="muted">Muted</Link></p>
      <p><Link href="https://github.com/afshinhaghighat/mitena-ui" external>View on GitHub</Link></p>
      <p><Link href="#pricing" arrow>See pricing</Link> · <Link href="#soon" disabled>Coming soon</Link></p>
    </Stack>
  );
}
