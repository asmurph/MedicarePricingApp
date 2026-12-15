import { badge, button, empty, field, heading, panel, select, table, textarea } from "../ui";
import { state } from "../state";
import { createCaseApi } from "../case-api.mjs";

let currentCase = null;
let isLoading = false;
let loadError = null;
let lastLoadedCaseId = null;
let renderCallback = null;
let api = null;

export function setPricingCaseRender(callback) {
  renderCallback = callback;
}

async function getAuthToken() {
  const response = await fetch(`${PRICING_CONFIG.apiBaseUrl}/api/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "dev" })
  });
  if (!response.ok) throw new Error(`Auth failed: ${response.status}`);
  const data = await response.json();
  return data.token || data;
}

async function loadCase(caseId) {
  if (!caseId) return;
  if (lastLoadedCaseId === caseId && currentCase) return;
  
  try {
    isLoading = true;
    loadError = null;
    if (!api) {
      api = createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getAuthToken });
    }
    currentCase = await api.get(caseId);
    lastLoadedCaseId = caseId;
  } catch (error) {
    console.error("Failed to load case:", error);
    loadError = error.message;
    currentCase = null;
  } finally {
    isLoading = false;
    if (renderCallback) renderCallback();
  }
}

const caseTabs = ["Overview", "Codes", "Methodology", "Documents", "Approvals", "Outcomes & implementation"];
function tabs(items, active, attr) {
  return `<div class="tabs" role="tablist">${items.map((item) => `<button type="button" role="tab" aria-selected="${item === active}" class="${item === active ? "active" : ""}" ${attr}="${item}">${item}</button>`).join("")}</div>`;
}

function caseContent() {
  if (!currentCase) return empty("No case data loaded");

  const item = currentCase;
  switch (state.caseTab) {
    case "Codes": return panel("Related codes", "Codes associated with this pricing case", table(["Code", "Description", "Status", "Effective date"], [[item.code || item.cptHcpcsCode || "—", item.service || item.descriptor || "—", badge("Active", "green"), item.effectiveDate ? new Date(item.effectiveDate).toLocaleDateString() : "—"]]));
    case "Methodology": return panel("Methodology evaluation", "Document the pricing approach and supporting rationale.", `<div class="fields">${select("Proposed methodology", ["Select methodology", "Comparable pricing", "Invoice-based", "Manual review"], "Select methodology")}${field("Reference source", "Enter source")}${textarea("Rationale", "Describe the proposed approach")}</div>${button("Open pricing calculations →", "pricing-calculations", "link-button")}`);
    case "Documents": return panel("Documents", "Supporting documentation for this case", empty("Document storage and uploads are not connected in this preview."));
    case "Approvals": return panel("Approvals", "Review and approval history", empty("Approval routing and history are not connected in this preview."));
    case "Outcomes & implementation": return `<div class="stack">${panel("Determination summary", "Record the pricing decision and rationale.", `<div class="fields">${select("Determination", ["Select determination", "Approved", "Returned for review", "Not approved"], "Select determination")}${field("Effective date", "", "date")}${textarea("Decision rationale", "Summarize the determination")}</div>`)}${panel("Implementation action plan", "Coordinate the actions required to implement the decision.", `<div class="fields">${field("Action owner", "Enter owner")}${field("Target date", "", "date")}${textarea("Implementation actions", "Describe next steps")}</div>`)}${panel("Postimplementation validation", "Confirm the outcome after implementation.", `<div class="fields">${select("Validation status", ["Not started", "In progress", "Complete"], "Not started")}${textarea("Validation notes", "Record validation findings")}</div>`)}</div>`;
    default: return `<div class="content-grid"><div class="stack">${panel("Case overview", "Summary of the selected pricing request", `<div class="details-grid">
      <div><span>Case ID</span><strong>${item.id}</strong></div>
      <div><span>Case number</span><strong>${item.caseNumber || "—"}</strong></div>
      <div><span>Work type</span><strong>${item.type || item.workType || "—"}</strong></div>
      <div><span>Code</span><strong>${item.code || item.cptHcpcsCode || "—"}</strong></div>
      <div><span>Assigned to</span><strong>${item.assignee || "Unassigned"}</strong></div>
      <div><span>Priority</span>${badge(item.priority || "—", item.priority === "High" ? "amber" : "neutral")}</div>
      <div><span>Status</span><strong>${item.submissionStatus || item.stage || "—"}</strong></div>
      <div><span>Due date</span><strong>${item.due || (item.dueDate ? new Date(item.dueDate).toLocaleDateString() : "—")}</strong></div>
    </div>`)}${panel("Case progression", "Workflow stages", `<div class="progress-steps">
      <div><span style="background: #38876b; color: white; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">✓</span><strong>Intake</strong></div>
      <div><span style="background: #38876b; color: white; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">✓</span><strong>Assessment</strong></div>
      <div><span style="background: #3474aa; color: white; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">•</span><strong>${item.submissionStatus === "Completed" ? "Complete" : "Pricing"}</strong></div>
      <div><span style="border: 1px solid #cad4de; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;"></span><strong>Review</strong></div>
      <div><span style="border: 1px solid #cad4de; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;"></span><strong>Implementation</strong></div>
    </div>`)}</div><aside class="stack">${panel("Next steps", "Keep this case moving", `<ul class="check-list">
      <li>Review supporting information</li>
      <li>Complete technology assessment</li>
      <li>Evaluate pricing methodology</li>
    </ul>${button("Technology assessment →", "technology-assessment", "link-button")}`)}${panel("Related records", "Connected workflow activities", `<p class="muted">Issue: ${item.issueSummary || "No summary provided"}</p>`)}</aside></div>`;
  }
}

export function pricingCase() {
  const caseId = state.selectedCaseId;
  
  if (caseId && (lastLoadedCaseId !== caseId || !currentCase)) {
    if (!isLoading) {
      loadCase(caseId);
    }
  }

  if (!caseId) {
    return `${heading("CASE WORKSPACE", "No case selected", "")}
      <div class="panel" style="padding: 40px; text-align: center;">
        <p>Select a case from the work queue to view details.</p>
      </div>`;
  }

  if (isLoading) {
    return `${heading("CASE WORKSPACE", "Loading case details...", "")}
      <div class="panel" style="padding: 40px; text-align: center;">
        <strong>Loading case details...</strong>
      </div>`;
  }

  if (loadError) {
    return `${heading("CASE WORKSPACE", "Error loading case", "")}
      <div class="panel" style="padding: 40px; text-align: center; color: red;">
        <strong>Error:</strong> ${loadError}
      </div>`;
  }

  if (!currentCase) {
    return `${heading("CASE WORKSPACE", "No case found", "")}
      <div class="panel" style="padding: 40px; text-align: center;">
        <p>Could not load case details.</p>
      </div>`;
  }

  const item = currentCase;
  return `${heading(`CASE WORKSPACE / ${item.caseNumber || item.id}`, "Pricing case workspace", "Review the case, supporting evidence, and pricing determination.", badge(item.submissionStatus || item.stage || "—", "blue"))}<div class="case-banner"><div><span class="case-icon">◇</span><div><strong>${item.caseNumber || item.id}</strong><small>${item.code || item.cptHcpcsCode || "—"} · ${item.type || item.workType || "—"}</small></div></div>${badge(`${item.priority || "—"} priority`, item.priority === "High" ? "amber" : "neutral")}</div>${tabs(caseTabs, state.caseTab, "data-case-tab")}${caseContent()}`;
}
