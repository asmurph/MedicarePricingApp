import { badge, button, caseRows, heading, panel, table } from "../ui";
import { cases } from "../data";

export function commandCenter() {
  const metrics = [["Open workload", "42", "+6 since last week", "up"], ["Due within 14 days", "11", "4 high-priority items", ""], ["Awaiting review", "8", "Across 3 work types", ""], ["Completed this month", "24", "+12% from last month", "up"]];
  const stages = [["Under review", 78, 16], ["Comparator analysis", 60, 12], ["Medical director review", 44, 8], ["Implementation QA", 70, 6]];
  return `${heading("WORKSPACE OVERVIEW", "Pricing command center", "Operational readiness across active Medicare pricing work.", button("+ Open new case", "new-case", "primary"))}
    <div class="metrics">${metrics.map(([label, value, detail, tone]) => `<div class="metric"><span>${label}</span><strong>${value}</strong><small class="${tone}">${detail}</small></div>`).join("")}</div>
    <div class="dashboard-grid">
      ${panel("Workload by stage", "Active cases and current bottlenecks", `<div class="stage-list">${stages.map(([name, width, count]) => `<div class="stage-row"><span>${name}</span><div class="bar"><i style="width:${width}%"></i></div><strong>${count}</strong></div>`).join("")}</div><div class="panel-footer">${button("View work queue →", "work-queue", "link-button")}</div>`)}
      ${panel("Upcoming deadlines", "Items needing attention soon", `<div class="deadline-list">${cases.slice(0, 3).map((item) => `<div><span class="date-icon">▣</span><div><strong>${item.service}</strong><small>${item.id} · ${item.due}</small></div>${badge(item.priority, item.priority === "High" ? "amber" : "neutral")}</div>`).join("")}</div>`)}
    </div>
    ${panel("Priority work", "Cases requiring attention across the pricing workflow", table(["Case ID", "Service / code", "Work type", "Stage", "Priority", "Due date"], caseRows(cases.slice(0, 4))))}`;
}
