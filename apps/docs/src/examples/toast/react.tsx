import { Button, ToastProvider, useToast } from "@motifspan/react";

function SaveButton() {
  const toast = useToast();
  return <Button onClick={() => toast.show({ title: "Changes saved", description: "Your theme is live.", tone: "success" })}>Save theme</Button>;
}

export default function Example() {
  return (
    <ToastProvider>
      <SaveButton />
    </ToastProvider>
  );
}
