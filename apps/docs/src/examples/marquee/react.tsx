import { Marquee, Stack } from "@mitena-ui/react";

const logos = ["Northwind", "Lumen", "Helio", "Quanta", "Brightline", "Orbital", "Vela", "Kestrel"];
const logo = { fontWeight: 700, fontSize: "1.25rem", color: "var(--mi-text-subtle)", whiteSpace: "nowrap" } as const;

export default function Example() {
  return (
    <Stack gap={4}>
      <Marquee label="Trusted by">
        {logos.map((name) => <span key={name} style={logo}>{name}</span>)}
      </Marquee>
      <Marquee label="Trusted by, second row" reverse duration={40}>
        {logos.slice().reverse().map((name) => <span key={name} style={logo}>{name}</span>)}
      </Marquee>
    </Stack>
  );
}
