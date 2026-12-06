import { Chart } from "@mitena-ui/integrations/react";
import type { ChartConfiguration } from "chart.js";

// Configs live outside the component so they keep their identity between renders.
const activity: ChartConfiguration<"line"> = {"type": "line", "data": {"labels": ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"], "datasets": [{"label": "Active users", "data": [1240, 1380, 1325, 1510, 1690, 1655, 1870, 2045]}, {"label": "Trials", "data": [310, 335, 360, 348, 402, 431, 455, 498]}]}};
const revenue: ChartConfiguration<"bar"> = {"type": "bar", "data": {"labels": ["Starter", "Team", "Business", "Enterprise"], "datasets": [{"label": "Revenue (k$)", "data": [8.4, 21.6, 17.2, 12.9]}]}, "options": {"plugins": {"legend": {"display": false}}}};
const sources: ChartConfiguration<"doughnut"> = {"type": "doughnut", "data": {"labels": ["Search", "Direct", "Referral", "Social"], "datasets": [{"label": "Share of visits (%)", "data": [46, 27, 17, 10]}]}, "options": {"cutout": "68%"}};

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }}>
      <div style={{ gridColumn: "1 / -1" }}>
        <Chart config={activity} title="Active users" meta="Last 8 weeks" value="2,045" height="260px" label="Weekly active users rose from 1,240 to 2,045 over eight weeks; trials rose from 310 to 498." />
      </div>
      <Chart config={revenue} title="Revenue by plan" meta="This month, thousands of dollars" label="Monthly revenue by plan: Starter 8.4k, Team 21.6k, Business 17.2k, Enterprise 12.9k dollars." />
      <Chart config={sources} title="Traffic sources" meta="Share of visits" label="Traffic sources: search 46%, direct 27%, referral 17%, social 10%." />
    </div>
  );
}
