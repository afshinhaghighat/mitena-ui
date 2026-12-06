import { Button, Card, ThemeScope } from "@mitena-ui/react";

export default function Example() {
  return (
    <div className="mi-inline" data-gap="4">
      <ThemeScope theme="light" brand="mitena"><Card padding="md"><Button>Mitena, light</Button></Card></ThemeScope>
      <ThemeScope theme="dark" brand="pomegranate" locale="fa"><Card padding="md"><Button>انار، تیره</Button></Card></ThemeScope>
    </div>
  );
}
