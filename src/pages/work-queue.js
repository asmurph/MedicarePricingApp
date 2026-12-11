import { button, caseRows, escapeHtml, heading, panel, select, table } from "../ui";
import { state } from "../state";
import { cases } from "../data";

export function workQueue() {
  const filtered = cases.filter((item) => Object.values(item).join(" ").toLowerCase().includes(state.query.toLowerCase()) && (state.stage === "All stages" || item.stage === state.stage));
  return `${heading("CASE MANAGEMENT", "Pricing work queue", "Find and manage pricing work across all stages.", button("+ Open new case", "new-case", "primary"))}
    ${panel("All pricing cases", "Search and filter the illustrative work queue.", `<div class="filters"><label class="search"><span class="sr-only">Search cases</span><input id="case-search" type="search" placeholder="Search by case, code or service" value="${escapeHtml(state.query)}"></label>${select("Stage", ["All stages", "Under review", "Comparator analysis", "Medical director review", "Implementation QA"], state.stage, 'id="stage-filter"')}</div><div class="result-count">${filtered.length} ${filtered.length === 1 ? "case" : "cases"} shown</div><div id="case-results">${table(["Case ID", "Service / code", "Work type", "Stage", "Priority", "Due date"], caseRows(filtered))}</div>`)}`;
}
