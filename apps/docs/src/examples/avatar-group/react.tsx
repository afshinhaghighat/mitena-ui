import { AvatarGroup, Stack } from "@mitena-ui/react";

const team = [
  { name: "Leila Ahmadi" },
  { name: "Jonas Weber" },
  { name: "Mina Karimi" },
  { name: "Ravi Patel" },
  { name: "Sofia Rossi" },
  { name: "Tom Becker" },
];

export default function Example() {
  return (
    <Stack gap={4}>
      <AvatarGroup label="Design team" people={team} max={4} />
      <AvatarGroup label="Reviewers" people={team.slice(0, 3)} size="sm" />
      <AvatarGroup label="Project owners" people={team.slice(2)} size="lg" max={3} />
    </Stack>
  );
}
