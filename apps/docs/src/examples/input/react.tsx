import { Field, Input, PasswordInput, SearchInput, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={4} style={{ maxWidth: 380 }}>
      <Field label="Email"><Input type="email" placeholder="name@example.com" /></Field>
      <Field label="Password"><PasswordInput /></Field>
      <SearchInput aria-label="Search components" placeholder="Search components" />
    </Stack>
  );
}
