import { Field, Input, Repeater } from "@mitena-ui/react";

export default function Example() {
  return (
    <div style={{ maxWidth: 560 }}>
      <Repeater defaultCount={2} max={5} messages={{ add: "Add teammate", remove: (i) => `Remove teammate ${i}` }}>
        {(index, key) => (
          <>
            <Field label="Name" id={`name-${key}`}>
              <Input name={`members[${index}][name]`} placeholder="Ada Lovelace" />
            </Field>
            <Field label="Email" id={`email-${key}`}>
              <Input type="email" name={`members[${index}][email]`} placeholder="ada@example.com" />
            </Field>
          </>
        )}
      </Repeater>
    </div>
  );
}
