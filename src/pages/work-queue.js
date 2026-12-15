import { button, caseRows, escapeHtml, heading, panel, select, table } from "../ui";
import { state } from "../state";
import { createCaseApi } from "../case-api.mjs";

let cachedCases = null;
let isLoadingCases = false;
let loadError = null;
let api = null;
let renderCallback = null;
let generation = 0;

export function setWorkQueueRender(callback) {
  renderCallback = callback;
}

export function invalidateWorkQueue() {
  cachedCases = null;
  loadError = null;
  generation++;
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

async function loadCases() {
  if (cachedCases || isLoadingCases) return;
  const requestGeneration = generation;
  
  try {
    isLoadingCases = true;
    if (!api) {
      api = createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getAuthToken });
    }
    const cases = await api.list();
    if (!Array.isArray(cases)) throw new Error("The API returned an invalid case list.");
    if (requestGeneration !== generation) return;
    cachedCases = cases.map((item) => ({
      id: item.caseId,
      service: item.descriptor,
      code: item.cptHcpcsCode,
      type: item.workType,
      stage: item.status || item.submissionStatus,
      priority: item.priority,
      due: item.dueDate
    }));
  } catch (error) {
    console.error("Failed to load cases from API:", error);
    if (requestGeneration === generation) loadError = error.message;
  } finally {
    isLoadingCases = false;
    if (renderCallback) renderCallback();
  }
}

export function workQueue() {
  // Trigger load on first render
  if (!cachedCases && !isLoadingCases && !loadError) {
    loadCases();
  }
  
  if (isLoadingCases) {
    return `${heading("CASE MANAGEMENT", "Pricing work queue", "Loading cases...")}`;
  }
  
  if (loadError) {
    return `${heading("CASE MANAGEMENT", "Pricing work queue", "Error loading cases")}
      <div class="panel" style="padding: 40px; text-align: center; color: red;">
        <strong>Error:</strong> ${escapeHtml(loadError)}
      </div>`;
  }
  
  if (!cachedCases || cachedCases.length === 0) {
    return `${heading("CASE MANAGEMENT", "Pricing work queue", "No cases")}
      <div class="panel" style="padding: 40px; text-align: center;">
        <p>No cases found.</p>
      </div>`;
  }
  
  const stages = [...new Set(cachedCases.map((item) => item.stage).filter(Boolean))].sort();
  const filtered = cachedCases.filter((item) => Object.values(item).join(" ").toLowerCase().includes(state.query.toLowerCase()) && (state.stage === "All stages" || item.stage === state.stage));
  
  return `${heading("CASE MANAGEMENT", "Pricing work queue", "Find and manage pricing work across all stages.", button("+ Open new case", "new-case", "primary"))}
    ${panel("All pricing cases", "Search and filter cases.", `<div class="filters"><label class="search"><span class="sr-only">Search cases</span><input id="case-search" type="search" placeholder="Search by case, code or service" value="${escapeHtml(state.query)}"></label>${select("Stage", ["All stages", ...stages], state.stage, 'id="stage-filter"')}</div><div class="result-count">${filtered.length} ${filtered.length === 1 ? "case" : "cases"} shown</div><div id="case-results">${table(["Case ID", "Service / code", "Work type", "Stage", "Priority", "Due date"], caseRows(filtered))}</div>`)}`;
}
