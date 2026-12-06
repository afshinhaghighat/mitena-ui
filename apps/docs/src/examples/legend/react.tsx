import { Legend, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <Legend items={[{ label: "Revenue", tone: "action" }, { label: "Expenses", tone: "accent" }, { label: "Forecast", tone: "neutral" }]} />
      <Legend shape="line" items={[{ label: "This year", color: "#155dfc" }, { label: "Last year", color: "#94a3b8" }]} />
      <Legend
        shape="square"
        orientation="vertical"
        items={[
          { label: "Paid", tone: "success", value: "1,284" },
          { label: "Pending", tone: "warning", value: "312" },
          { label: "Overdue", tone: "danger", value: "27" },
        ]}
      />
    </Stack>
  );
}
