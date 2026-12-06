import { MapView } from "@mitena-ui/integrations/react";
// Once in your app: import "leaflet/dist/leaflet.css";

const places = [
  {
    "lat": 52.5251,
    "lng": 13.4024,
    "label": "Mitte studio",
    "description": "Design team, 3rd floor"
  },
  {
    "lat": 52.4986,
    "lng": 13.4473,
    "label": "Kreuzberg lab",
    "description": "Hardware prototyping"
  },
  {
    "lat": 52.5389,
    "lng": 13.4248,
    "label": "Prenzlauer Berg café",
    "description": "Fridays, 9 am stand-up"
  },
  {
    "lat": 52.5075,
    "lng": 13.3326,
    "label": "Charlottenburg office",
    "description": "Sales and support"
  }
];

export default function Example() {
  return <MapView label="Our places in Berlin" center={[52.517, 13.395]} zoom={12} markers={places} height="340px" />;
}
