import { badge, button, empty, escapeHtml, field, heading, panel, select, table, textarea } from "../ui";
import { state } from "../state";
import { createCaseApi } from "../case-api.mjs";
import { getCaseAccessToken } from "../auth";

let currentCase = null;
let isLoading = false;
let loadError = null;
let lastLoadedCaseId = null;
let renderCallback = null;
let api = null;
let generation = 0;

export function setPricingCaseRender(callback) {
  renderCallback = callback;
}

export function invalidatePricingCase() {
  generation++;
  currentCase = null;
  lastLoadedCaseId = null;
  loadError = null;
  isLoading = false;
}

async function loadCase(caseId) {
  const requestGeneration = ++generation;
  lastLoadedCaseId = caseId;
  isLoading = true;
  loadError = null;
  currentCase = null;
  try {
    if (!api) {
      api = createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getCaseAccessToken });
    }
    const result = await api.get(caseId);
    if (requestGeneration === generation) currentCase = result;
  } catch (error) {
    if (requestGeneration === generation) {
      console.error("Failed to load case:", error);
      loadError = error.message;
    }
  } finally {
    if (requestGeneration === generation) {
      isLoading = false;
      if (renderCallback) renderCallback();
    }
  }
}

const caseTabs = ["Overview", "Codes", "Methodology", "Documents", "Approvals", "Outcomes & implementation"];
const routeTabs = [["technology-assessment", "Technology assessment"], ["pricing-calculations", "Pricing calculations"]];
const display = (value) => escapeHtml(value == null || value === "" ? "—" : value);
function displayDate(value) {
  if (!value) return "—";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return Number.isNaN(date.getTime()) ? display(value) : escapeHtml(date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }));
}

function tabs(items, active, attr) {
  return `<div class="tabs" role="tablist">${items.map((item) => `<button type="button" role="tab" aria-selected="${item === active}" class="${item === active ? "active" : ""}" ${attr}="${item}">${item}</button>`)  .join("")}${routeTabs.map(([route, label]) => `<button type="button" role="tab" aria-selected="false" data-route="${route}">${label}</button>`).join("")}</div>`;
}

function overview(item) {
  const caseId = item.caseId || state.selectedCaseId;
  const classification = [
    ["Request type", item.requestType], ["Work type", item.workType], ["Priority", item.priority],
    ["Request source", item.requestSource], ["Effective date", item.effectiveDate, true], ["Jurisdiction", item.jurisdiction]
  ];
  const code = item.cptHcpcsCode || item.code;
  const relatedCodes = code
    ? `<div class="case-code"><div><strong>${display(code)}</strong> ${badge("Primary", "blue")}<span>${display(item.descriptor || item.service)}</span></div></div>`
    : empty(item.codeMode === "pending" ? "Primary code pending." : "No primary code recorded.");
  const methodology = [
    ["Proposed approach", item.calculationMethodology], ["Comparator codes", item.comparatorCodes],
    ["Facility allowance", item.facilityAllowance], ["Nonfacility allowance", item.nonFacilityAllowance]
  ];
  const stages = ["Intake", "Research", "Comparator analysis", "Medical director review", "Committee review", "Preimplementation QA", "System action", "Validation"];
  // Use the API workflow stage when available. Otherwise show a neutral, unverified state.
  const stageAliases = { "intake complete": 0, "research complete": 1, "comparator analysis": 2 };
  const rawStage = String(item.workflowStage || item.currentStage || item.stage || "").trim().toLowerCase();
  const activeStage = stages.findIndex(stage => stage.toLowerCase() === rawStage);
  const stageIndex = activeStage >= 0 ? activeStage : (stageAliases[rawStage] ?? -1);
  const progressMarkup = `<ol class="case-progress-list case-progress-steps" aria-label="Pricing case progress">${stages.map((stage, index) => {
    const completed = stageIndex >= 0 && index < stageIndex;
    const active = stageIndex === index;
    const status = completed ? "Completed" : active ? "Current stage" : stageIndex < 0 ? "Status unavailable" : "Not started";
    return `<li class="case-progress-step ${completed ? "is-complete" : active ? "is-current" : "is-pending"}" ${active ? 'aria-current="step"' : ""}><span class="case-progress-marker" aria-hidden="true">${completed ? "✓" : index + 1}</span><div><strong>${stage}${completed ? " complete" : ""}</strong><small>${status}</small></div></li>`;
  }).join("")}</ol>`;
  const controls = ["Code descriptor verified", "Effective date verified", "Comparator rationale complete", "Supporting documents linked", "Allowance calculation validated"];

  return `<div class="content-grid case-overview"><div class="stack">
    ${panel("Case classification", "Required intake and routing information", `<div class="case-classification">${classification.map(([label, value, date]) => `<div><span>${label}</span><div class="case-readonly">${date ? displayDate(value) : display(value)}</div></div>`).join("")}</div>${item.submissionStatus === "Draft" ? `<a class="text-link case-edit-link" href="#new-case?id=${encodeURIComponent(caseId)}">Edit draft intake</a>` : ""}`)}
    ${panel("Related codes", "Primary code recorded for this case", `${relatedCodes}<div class="case-unavailable-action"><button type="button" class="button secondary" disabled>+ Link code</button><span>Linking additional codes is not connected.</span></div>`)}
    ${panel("Current methodology evaluation", "Values recorded for this case", `<div class="case-methodology">${methodology.map(([label, value]) => `<div><span>${label}</span><strong>${display(value)}</strong></div>`).join("")}</div><div class="inline-note"><strong>Analyst rationale</strong><br>Not connected.</div>`)}
  </div><aside class="stack">
          ${panel("Case progression", stageIndex < 0 ? "Workflow stage not yet available" : "", progressMarkup)}  ${panel("Controls", "Required before submission", `<ul class="case-controls">${controls.map((control) => `<li><span>${control}</span><small>Unavailable</small></li>`).join("")}</ul><p class="muted">Control verification is not connected.</p>`)}
    ${panel("Next steps", "Keep this case moving", `<ul class="check-list"><li>Review supporting information</li><li>Complete technology assessment</li><li>Evaluate pricing methodology</li></ul>${button("Technology assessment →", "technology-assessment", "link-button")}`)}
    ${panel("Related records", "Connected workflow activities", `<p class="muted">Issue: ${display(item.issueSummary || "No summary provided")}</p>`)}
  </aside></div>`;
}

function caseContent() {
  if (!currentCase) return empty("No case data loaded");

  const item = currentCase;
  switch (state.caseTab) {
    case "Codes": return panel("Related codes", "Codes associated with this pricing case", table(["Code", "Description", "Status", "Effective date"], [[display(item.code || item.cptHcpcsCode), display(item.service || item.descriptor), "Unavailable", displayDate(item.effectiveDate)]]));
    case "Methodology": return panel("Methodology evaluation", "Document the pricing approach and supporting rationale.", `<div class="fields">${select("Proposed methodology", ["Select methodology", "Comparable pricing", "Invoice-based", "Manual review"], "Select methodology")}${field("Reference source", "Enter source")}${textarea("Rationale", "Describe the proposed approach")}</div>${button("Open pricing calculations →", "pricing-calculations", "link-button")}`);
    case "Documents": return panel("Documents", "Supporting documentation for this case", empty("Document storage and uploads are not connected in this preview."));
    case "Approvals": return panel("Approvals", "Review and approval history", empty("Approval routing and history are not connected in this preview."));
    case "Outcomes & implementation": return `<div class="stack">${panel("Determination summary", "Record the pricing decision and rationale.", `<div class="fields">${select("Determination", ["Select determination", "Approved", "Returned for review", "Not approved"], "Select determination")}${field("Effective date", "", "date")}${textarea("Decision rationale", "Summarize the determination")}</div>`)}${panel("Implementation action plan", "Coordinate the actions required to implement the decision.", `<div class="fields">${field("Action owner", "Enter owner")}${field("Target date", "", "date")}${textarea("Implementation actions", "Describe next steps")}</div>`)}${panel("Postimplementation validation", "Confirm the outcome after implementation.", `<div class="fields">${select("Validation status", ["Not started", "In progress", "Complete"], "Not started")}${textarea("Validation notes", "Record validation findings")}</div>`)}</div>`;
    default: return overview(item);
  }
}

export function pricingCase() {
  const caseId = state.selectedCaseId;
  
  if (caseId && lastLoadedCaseId !== caseId) loadCase(caseId);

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
        <strong>Error:</strong> ${escapeHtml(loadError)}
        <div><button type="button" class="button secondary" data-case-retry>Retry</button></div>
      </div>`;
  }

  if (!currentCase) {
    return `${heading("CASE WORKSPACE", "No case found", "")}
      <div class="panel" style="padding: 40px; text-align: center;">
        <p>Could not load case details.</p>
      </div>`;
  }

  const item = currentCase;
  return `<div class="case-workspace-heading"><a class="back-link" href="#work-queue"><span aria-hidden="true">←</span> Work queue</a><div class="case-workspace-heading-main"><div class="case-title"><span class="case-icon">◇</span><div><div class="eyebrow">CASE ${display(item.caseNumber || item.caseId || caseId)} · ${display(item.workType)}</div><h1>${display(item.caseTitle || "Pricing case workspace")}</h1><div class="case-meta">${badge(display(item.status || item.submissionStatus), "blue")} ${item.status && item.submissionStatus && item.status !== item.submissionStatus ? badge(display(item.submissionStatus), "neutral") : ""} ${badge(`${display(item.priority)} priority`, item.priority === "High" ? "amber" : "neutral")} <span>Case ID: ${display(item.caseId || caseId)}</span><span>Owner: ${display(item.assignedStaff || item.assignee || "Unassigned")}</span><span>Due: ${displayDate(item.dueDate)}</span></div></div></div><div class="case-heading-actions"><button type="button" class="button secondary" disabled>More</button><button type="button" class="button primary" disabled>Submit for review</button><small>Additional actions and review submission are not connected.</small></div></div></div>${tabs(caseTabs, state.caseTab, "data-case-tab")}${caseContent()}`;
}

// Scoped styles for the vertical progress navigation shown in the case workspace.
// Import this stylesheet into the app's global CSS if inline styles are disallowed by CSP.
