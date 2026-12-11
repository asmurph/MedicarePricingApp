import { badge, escapeHtml, heading, panel, select, table } from "../ui";
import { state } from "../state";
import { requirements } from "../data";

export function requirementsPage() {
  const filtered = requirements.filter((row) => row.join(" ").toLowerCase().includes(state.requirementQuery.toLowerCase()) && (state.requirementArea === "All areas" || row[3] === state.requirementArea));
  return `${heading("REFERENCE", "Business & system requirements", "Explore the requirements supporting the pricing workspace.")}
    ${panel("Requirements traceability", "Illustrative requirements mapped to workflow areas and screens.", `<div class="filters"><label class="search"><span class="sr-only">Search requirements</span><input id="requirement-search" type="search" placeholder="Search requirements" value="${escapeHtml(state.requirementQuery)}"></label>${select("Workflow area", ["All areas", "Intake", "Workflow", "Assessment", "Calculation", "Outcome", "Revision"], state.requirementArea, 'id="requirement-filter"')}</div><div class="result-count">${filtered.length} requirements shown</div>${table(["ID", "Capability", "Requirement", "Workflow area", "Screen"], filtered.map((row) => [row[0], `<strong>${row[1]}</strong>`, row[2], badge(row[3], "blue"), row[4]]))}`)}`;
}
