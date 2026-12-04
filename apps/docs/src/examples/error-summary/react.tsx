import { ErrorSummary } from "@motifspan/react";

export default function Example() {
  return (
    <ErrorSummary
      title="There are 2 problems"
      errors={[
        { fieldId: "email", message: "Enter an email address like name@example.com" },
        { fieldId: "terms", message: "Accept the terms to continue" },
      ]}
    />
  );
}
