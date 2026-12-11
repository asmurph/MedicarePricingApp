import { badge, button, empty, field, heading, panel, select, table, textarea } from "../ui";
import { state } from "../state";
import { cases } from "../data";

const caseTabs = ["Overview", "Codes", "Methodology", "Documents", "Approvals", "Outcomes & implementation"];
function tabs(items, active, attr) {
  return `<div class="tabs" role="tablist">${items.map((item) => `<button type="button" role="tab" aria-selected="${item === active}" class="${item === active ? "active" : ""}" ${attr}="${item}">${item}</button>`).join("")}</div>`;
}

function caseContent() {
  const item = cases.find((entry) => entry.id === state.selectedCaseId) || cases[0];
  switch (state.caseTab) {
    case "Codes": return panel("Related codes", "Codes associated with this pricing case", table(["Code", "Description", "Status", "Effective date"], [[item.code, item.service, badge("Illustrative", "blue"), "Not available"]]));
    case "Methodology": return panel("Methodology evaluation", "Document the pricing approach and supporting rationale.", `<div class="fields">${select("Proposed methodology", ["Select methodology", "Comparable pricing", "Invoice-based", "Manual review"], "Select methodology")}${field("Reference source", "Enter source")}${textarea("Rationale", "Describe the proposed approach")}</div>${button("Open pricing calculations →", "pricing-calculations", "link-button")}`);
    case "Documents": return panel("Documents", "Supporting documentation for this case", empty("Document storage and uploads are not connected in this preview."));
    case "Approvals": return panel("Approvals", "Review and approval history", empty("Approval routing and history are not connected in this preview."));
    case "Outcomes & implementation": return `<div class="stack">${panel("Determination summary", "Record the pricing decision and rationale.", `<div class="fields">${select("Determination", ["Select determination", "Approved", "Returned for review", "Not approved"], "Select determination")}${field("Effective date", "", "date")}${textarea("Decision rationale", "Summarize the determination")}</div>`)}${panel("Implementation action plan", "Coordinate the actions required to implement the decision.", `<div class="fields">${field("Action owner", "Enter owner")}${field("Target date", "", "date")}${textarea("Implementation actions", "Describe next steps")}</div>`)}${panel("Postimplementation validation", "Confirm the outcome after implementation.", `<div class="fields">${select("Validation status", ["Not started", "In progress", "Complete"], "Not started")}${textarea("Validation notes", "Record validation findings")}</div>`)}</div>`;
    default: return `<div class="content-grid"><div class="stack">${panel("Case overview", "Summary of the selected pricing request", `<div class="details-grid"><div><span>Case ID</span><strong>${item.id}</strong></div><div><span>Work type</span><strong>${item.type}</strong></div><div><span>Code</span><strong>${item.code}</strong></div><div><span>Assigned to</span><strong>Pricing advisor</strong></div><div><span>Priority</span>${badge(item.priority, item.priority === "High" ? "amber" : "neutral")}</div><div><span>Due date</span><strong>${item.due}</strong></div></div>`)}${panel("Case progression", "Illustrative pricing workflow stages", `<div class="progress-steps">${["Intake", "Assessment", "Pricing", "Review", "Implementation"].map((stage, index) => `<div><span>${index + 1}</span><strong>${stage}</strong></div>`).join("")}</div>`)}</div><aside class="stack">${panel("Next steps", "Keep this case moving", `<ul class="check-list"><li>Review supporting information</li><li>Complete technology assessment</li><li>Evaluate pricing methodology</li></ul>${button("Technology assessment →", "technology-assessment", "link-button")}`)}${panel("Related records", "Connected workflow activities", `<p class="muted">Supporting records will appear here when the workspace is connected.</p>`)}</aside></div>`;
  }
}

export function pricingCase() {
  const item = cases.find((entry) => entry.id === state.selectedCaseId) || cases[0];
  return `${heading(`CASE WORKSPACE / ${item.id}`, "Pricing case workspace", "Review the case, supporting evidence, and pricing determination.", badge(item.stage, "blue"))}<div class="case-banner"><div><span class="case-icon">◇</span><div><strong>${item.service}</strong><small>${item.code} · ${item.type} · Illustrative case</small></div></div>${badge(`${item.priority} priority`, item.priority === "High" ? "amber" : "neutral")}</div>${tabs(caseTabs, state.caseTab, "data-case-tab")}${caseContent()}`;
}
