import { Chat, ChatMessage } from "@mitena-ui/react";

export default function Example() {
  return (
    <Chat aria-label="Support conversation" style={{ maxWidth: 520 }}>
      <ChatMessage name="Mina Karimi" time="09:12">Hi! My invoice for March shows the old billing address.</ChatMessage>
      <ChatMessage name="You" side="end" time="09:13 · Seen">Thanks Mina, I have updated it. A corrected PDF is on its way.</ChatMessage>
      <ChatMessage name="Mina Karimi" time="09:14">Perfect, got it. Can I also add a VAT number?</ChatMessage>
      <ChatMessage name="You" side="end" typing />
    </Chat>
  );
}
