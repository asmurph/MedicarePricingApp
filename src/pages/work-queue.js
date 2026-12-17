import { button, caseRows, escapeHtml, heading, panel, select, table } from "../ui";
import { state } from "../state";
import { createCaseApi } from "../case-api.mjs";
import { getCasePage } from "./work-queue-grid.mjs";

const columns = [
  ["Actions"], ["Service / code", "service"], ["Work type", "type"],
  ["Stage", "stage"], ["Priority", "priority"], ["Due date", "due"]
];
let page = 1;
let pageSize = 10;
let sortKey = "";
let sortDirection = "ascending";

export function resetWorkQueuePage() {
  page = 1;
}

export function setWorkQueuePageSize(value) {
  if ([10, 25, 50].includes(Number(value))) pageSize = Number(value);
  resetWorkQueuePage();
}

export function setWorkQueueSort(key) {
  if (!columns.some(([, column]) => column === key)) return;
  sortDirection = sortKey === key && sortDirection === "ascending" ? "descending" : "ascending";
  sortKey = key;
  resetWorkQueuePage();
}

export function moveWorkQueuePage(direction) {
  page = Math.max(1, page + direction);
}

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
      caseNumber: item.caseNumber,
      submissionStatus: item.submissionStatus,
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
  const result = getCasePage(cachedCases, { query: state.query, stage: state.stage, sortKey, sortDirection, page, pageSize });
  page = result.page;
  const headers = columns.map(([label, key]) => key ? { label, key, direction: sortKey === key ? sortDirection : "" } : label);
  const rows = caseRows(result.rows).map((row, index) => {
    const item = result.rows[index];
    if (!item.id) {
      row[0] = "Unavailable";
    } else {
      const label = escapeHtml(item.caseNumber || item.id);
      row[0] = `<button class="text-link" type="button" data-route="pricing-case" data-case-id="${escapeHtml(item.id)}" aria-label="View case ${label}">View</button>`;
      if (item.submissionStatus === "Draft") {
        row[0] += ` <a class="text-link" href="#new-case?id=${encodeURIComponent(item.id)}" aria-label="Edit draft ${label}">Edit</a>`;
      }
    }
    return row;
  });
  
  return `${heading("CASE MANAGEMENT", "Pricing work queue", "Find and manage pricing work across all stages.", button("+ Open new case", "new-case", "primary"))}
    ${panel("All pricing cases", "Search and filter cases.", `<div class="filters"><label class="search"><span class="sr-only">Search cases</span><input id="case-search" type="search" placeholder="Search by case, code or service" value="${escapeHtml(state.query)}"></label>${select("Stage", ["All stages", ...stages], state.stage, 'id="stage-filter"')}</div><div class="result-count" aria-live="polite">Showing ${result.start}–${result.end} of ${result.total} ${result.total === 1 ? "case" : "cases"}</div><div id="case-results">${table(headers, rows)}</div><nav class="pagination" aria-label="Case pages"><label class="page-size">Rows per page <select id="case-page-size">${[10, 25, 50].map((size) => `<option value="${size}"${size === pageSize ? " selected" : ""}>${size}</option>`).join("")}</select></label><div class="page-controls"><button type="button" class="button secondary" data-case-page="-1"${result.page === 1 ? " disabled" : ""}>Previous</button><span id="case-page-status" tabindex="-1" aria-live="polite">Page ${result.page} of ${result.pageCount}</span><button type="button" class="button secondary" data-case-page="1"${result.page === result.pageCount ? " disabled" : ""}>Next</button></div></nav>`)}`;
}
