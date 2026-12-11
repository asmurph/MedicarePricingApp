import { heading, panel } from "../ui";
import { getAccessToken } from "../auth";
import { createCaseApi } from "../case-api.mjs";

const createDraft = (id = null) => ({ id, saved: null, values: {}, existing: {}, attachments: [], uploadKey: `draft-${crypto.randomUUID()}`, status: "", error: "", busy: false, loaded: !id, submitted: false });
let draft = createDraft();

const text = (name, label, max, type = "text") => `<label class="field"><span>${label}</span><input name="${name}" type="${type}"${max ? ` maxlength="${max}"` : ""}></label>`;
const area = (name, label, max) => `<label class="field wide"><span>${label}</span><textarea name="${name}" rows="3" maxlength="${max}"></textarea></label>`;
const choice = (name, label, options) => `<label class="field"><span>${label}</span><select name="${name}">${options.map(([value, labelText]) => `<option value="${value}">${labelText}</option>`).join("")}</select></label>`;
const checkbox = (name, label) => `<label class="check-field"><input type="checkbox" name="${name}"><span>${label}</span></label>`;
const options = (values) => [["", "Select…"], ...values.map((value) => [value, value])];
const unavailable = (label, type = "text", placeholder = "Not supported by the current API") => `<label class="field"><span>${label}</span><input type="${type}" disabled data-unavailable placeholder="${placeholder}"></label>`;
const managed = (label) => unavailable(label, "text", "Managed by the backend");

export function newCase() {
  const actions = `<div class="form-actions"><button type="button" class="button secondary" id="save-draft">Save draft</button><button type="submit" class="button primary" form="new-case-form" id="submit-case">Submit case</button></div>`;
  return `${heading("CASE INTAKE", "Open a new pricing case", "Enter the intake details supported by the cases API.", actions)}
    <div id="case-message" class="case-message" role="status" aria-live="polite" hidden></div>
    <form id="new-case-form" novalidate>
      <div class="content-grid"><div class="stack">
        ${panel("Request classification", "A title is required for a draft. Additional fields are required for submission.", `<div class="fields">
          ${text("title", "Case title *", 200)}
          ${choice("requestType", "Request type *", [["", "Select…"], ["CR", "CR"], ["TDLR", "TDLR"], ["Internal Inquiry", "Internal Inquiry"], ["External inquiry", "External inquiry"], ["Recondsideration Request", "Reconsideration Request"], ["Senior Leadershipt Request", "Senior Leadership Request"], ...["CMS Request", "DOJ", "OIG", "UPIC", "FOIA"].map((item) => [item, item])])}
          ${choice("workType", "Work type *", options(["Ambulatory Surgical Center", "Blood products", "Category 3 Codes", "Clinical Lab", "Critical Access Hospital", "Drugs/biologicals", "Indicator 1", "MPFS/RU", "Portable X-ray", "Radio Pharmaceuticals", "TPNIES"]))}
          ${choice("priority", "Priority", options(["High", "Medium", "Low"]))}
          ${choice("requestSource", "Request source *", options(["CMS", "Contractor", "Internal"]))}
          ${text("dateReceived", "Date received", null, "date")}
        </div>`)}
        ${panel("Code and service identification", "Select code pending if a code has not been assigned.", `<div class="fields">
          ${choice("codeMode", "Code status", [["assigned", "Assigned code"], ["pending", "Code pending"]])}
          ${text("code", "CPT / HCPCS code", 5)}
          ${text("descriptor", "Descriptor", 500)}
          ${text("parenthetical", "Parenthetical or CPT instruction", 500)}
          ${text("manufacturer", "Manufacturer or developer", 200)}
          ${text("product", "Technology or product name", 200)}
          ${choice("siteOfService", "Site of service", options(["Facility", "Nonfacility", "Both"]))}
        </div>`)}
        ${panel("Timing, jurisdiction & assignment", "", `<div class="fields">
          ${text("effectiveDate", "Effective date *", null, "date")}
          ${choice("jurisdiction", "Jurisdiction *", options(["JH", "JL", "JN", "ALL"]))}
          ${text("dueDate", "Due date", null, "date")}
          ${text("assignee", "Assigned staff or team", 100)}
          ${checkbox("urgent", "Urgent or time-sensitive")}
        </div>`)}
        ${panel("Conditional routing", "Describe the review needed for this case.", `<div class="fields">
          ${checkbox("clinicalJudgment", "Clinical judgment required")}
          ${checkbox("novelTechnology", "New or novel technology")}
          ${checkbox("methodologyChanges", "Methodology substantially changes")}
          ${area("routingRationale", "Routing rationale", 2000)}
          ${checkbox("notifyTeams", "Notify assigned teams on creation")}
          ${checkbox("lockRouting", "Lock routing after intake validation")}
        </div>`)}
        ${panel("Supporting information", "Work-portion editing is not available on this screen.", `<div class="fields">
          ${area("issueSummary", "Issue summary", 4000)}
          ${text("comparatorCodes", "Comparator codes", 500)}
          ${area("specialInstructions", "Special instructions", 2000)}
        </div><div class="attachment-section"><label class="field"><span>Attachments</span><input type="file" id="case-files" multiple></label><p class="muted">Up to 25 files; 25 MB per file. Files upload when you save or submit the case.</p><ul id="attachment-list" class="attachment-list" aria-label="Selected attachments"></ul></div>`)}
        ${panel("Additional database fields", "These fields are in dbo.Cases but are unavailable until the API supports them.", `<div class="fields">
          ${unavailable("RecordAction")}${unavailable("RevisionDate", "date")}${unavailable("State")}${unavailable("AdditionalStates")}
          ${unavailable("Locality")}${unavailable("LOB")}${unavailable("PricingCategory")}${unavailable("AttachmentReference")}
          ${unavailable("Status")}${unavailable("FacilityAllowance")}${unavailable("NonFacilityAllowance")}${unavailable("Modifier")}
          ${unavailable("AdditionalModifiers")}${unavailable("WorkRVU")}${unavailable("PERVU")}${unavailable("MPRVU")}
          ${unavailable("GlobalDays")}${unavailable("CalculationMethodology")}${unavailable("DecisionDate", "date")}${unavailable("ApprovalStatus")}
          ${unavailable("ApproverName")}${unavailable("ApprovalRationale")}${unavailable("ApprovalDate", "date")}${unavailable("Frequency")}${unavailable("Revision")}
        </div>`)}
        ${panel("Database-managed fields", "These fields are assigned or maintained by the backend, not entered manually.", `<div class="fields">
          ${managed("CaseId")}${managed("CaseNumber")}${managed("SubmissionStatus")}${managed("CreatedBy")}
          ${managed("CreatedAt")}${managed("UpdatedBy")}${managed("UpdatedAt")}${managed("SubmittedBy")}
          ${managed("SubmittedAt")}${managed("CurrentVersion")}${managed("RowVersion")}
        </div>`)}
      </div><aside class="stack">
        ${panel("Intake readiness", `<strong id="intake-progress-label">0/8</strong>`, `<div class="intake-readiness">
          <div class="intake-progress-track" role="progressbar" aria-label="Intake readiness" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"><span id="intake-progress-bar"></span></div>
          <p class="intake-progress-help">Complete the required fields marked with an asterisk.</p>
          <ul class="intake-checklist">
            <li data-checklist-group="classification"><span class="intake-check" aria-hidden="true"></span><span>Request classification</span></li>
            <li data-checklist-group="code"><span class="intake-check" aria-hidden="true"></span><span>Code or temporary identifier</span></li>
            <li data-checklist-group="title-source"><span class="intake-check" aria-hidden="true"></span><span>Title and request source</span></li>
            <li data-checklist-group="effective-jurisdiction"><span class="intake-check" aria-hidden="true"></span><span>Effective date and jurisdiction</span></li>
          </ul>
        </div>`, "intake-readiness-panel")}
        ${panel("System-created audit fields", "These fields populate automatically and cannot be edited by the user.", `<div class="audit-fields">
          <div class="detail-line"><span>Case ID</span><strong id="audit-case-id">Generated on creation</strong></div>
          <div class="detail-line"><span>Created by</span><strong>Authenticated user</strong></div>
          <div class="detail-line"><span>Created date</span><strong>System timestamp</strong></div>
          <div class="detail-line"><span>Initial status</span><strong id="audit-initial-status">Unassigned</strong></div>
          <div class="detail-line"><span>Revision</span><strong>Version 1</strong></div>
        </div>`)}
        ${panel("What happens next", "", `<ol class="next-steps">
          <li>System validates required fields.</li>
          <li>Case ID and audit fields are created.</li>
          <li>Work routes according to work type.</li>
          <li>Owner or team receives the assignment.</li>
          <li>Related codes and supporting records can be added.</li>
        </ol>`)}
        ${panel("Saving and submitting", "An existing session with an account authorized for the API is required.", `<p class="muted">Save a draft to continue later. Submit sends the completed intake to the API. Fields marked * are required to submit; an assigned code is also required.</p><div class="inline-note">This form uses the API model. The other workspace screens still show illustrative data.</div>`)}
        ${panel("Case record", "Assigned by the API", `<div id="case-record" class="muted">A case number will appear after the first successful save.</div>`)}
      </aside></div>
    </form>`;
}

function api() {
  return createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getAccessToken });
}

function capture(form) {
  const values = {};
  for (const element of form.elements) {
    if (!element.name) continue;
    values[element.name] = element.type === "checkbox" ? element.checked : element.value;
  }
  return values;
}

function populate(form, values) {
  for (const element of form.elements) {
    if (!element.name || !(element.name in values)) continue;
    if (element.type === "checkbox") element.checked = Boolean(values[element.name]);
    else {
      const value = values[element.name] ?? "";
      if (element.tagName === "SELECT" && value && !Array.from(element.options).some((option) => option.value === value)) {
        element.add(new Option(value, value));
      }
      element.value = value;
    }
  }
}

function fromCase(data) {
  return {
    ...data,
    codeMode: data.codeMode || (data.code ? "assigned" : "pending"),
    clinicalJudgment: data.routing?.clinicalJudgment || false,
    novelTechnology: data.routing?.novelTechnology || false,
    methodologyChanges: data.routing?.methodologyChanges || false,
    routingRationale: data.routing?.rationale || ""
  };
}

function makePayload(values, existing, attachments) {
  const nullable = (name) => values[name]?.trim() || null;
  return {
    title: nullable("title"), requestType: nullable("requestType"), workType: nullable("workType"),
    priority: nullable("priority"), requestSource: nullable("requestSource"), dateReceived: nullable("dateReceived"),
    codeMode: values.codeMode, code: values.codeMode === "assigned" ? nullable("code") : null,
    descriptor: nullable("descriptor"), parenthetical: nullable("parenthetical"), manufacturer: nullable("manufacturer"),
    product: nullable("product"), siteOfService: nullable("siteOfService"), effectiveDate: nullable("effectiveDate"),
    jurisdiction: nullable("jurisdiction"), dueDate: nullable("dueDate"), assignee: nullable("assignee"),
    urgent: Boolean(values.urgent),
    routing: {
      clinicalJudgment: Boolean(values.clinicalJudgment), novelTechnology: Boolean(values.novelTechnology),
      methodologyChanges: Boolean(values.methodologyChanges), rationale: nullable("routingRationale")
    },
    workPortions: existing.workPortions ?? [],
    notifyTeams: Boolean(values.notifyTeams), lockRouting: Boolean(values.lockRouting),
    issueSummary: nullable("issueSummary"), comparatorCodes: nullable("comparatorCodes"),
    specialInstructions: nullable("specialInstructions"), attachmentIds: attachments.filter((item) => !item.removed).map((item) => item.id)
  };
}

function validation(values, final) {
  const required = [["title", "Case title"]];
  if (final) {
    required.push(["requestType", "Request type"], ["workType", "Work type"], ["requestSource", "Request source"],
      ["effectiveDate", "Effective date"], ["jurisdiction", "Jurisdiction"]);
    if (values.codeMode === "assigned") required.push(["code", "CPT / HCPCS code"]);
  }
  const errors = required.filter(([name]) => !values[name]?.trim()).map(([, label]) => `${label} is required`);
  if (values.codeMode === "assigned" && values.code?.trim() && !/^[a-z0-9]{5}$/i.test(values.code.trim())) errors.push("CPT / HCPCS code must contain 5 letters or digits");
  if (values.dueDate && values.dateReceived && values.dueDate < values.dateReceived) errors.push("Due date cannot be before date received");
  return errors;
}

function updateView(container) {
  const message = container.querySelector("#case-message");
  message.hidden = !draft.status && !draft.error;
  message.classList.toggle("error", Boolean(draft.error));
  message.setAttribute("role", draft.error ? "alert" : "status");
  message.textContent = draft.error || draft.status;
  const form = container.querySelector("#new-case-form");
  updateIntakeReadiness(container, capture(form));
  const disabled = draft.busy || !draft.loaded || draft.submitted;
  renderAttachments(container, disabled);
  for (const input of form.elements) input.disabled = disabled || input.hasAttribute("data-unavailable") || (input.name === "code" && form.elements.codeMode.value === "pending");
  container.querySelector("#save-draft").disabled = disabled;
  container.querySelector("#submit-case").disabled = disabled;
  container.querySelector("#save-draft").textContent = draft.saved ? "Update draft" : "Save draft";
  container.querySelector("#case-record").textContent = draft.saved
    ? `Case ${draft.saved.caseNumber || draft.saved.id} · ${draft.saved.status || "Saved"}`
    : "A case number will appear after the first successful save.";
  container.querySelector("#audit-case-id").textContent = draft.saved
    ? draft.saved.caseNumber || draft.saved.id
    : "Generated on creation";
  container.querySelector("#audit-initial-status").textContent = draft.saved?.status || "Unassigned";
}

function updateIntakeReadiness(container, values) {
  const checklist = [
    { group: "classification", complete: [values.requestType, values.workType].filter(Boolean).length, total: 2 },
    { group: "code", complete: [Boolean(values.codeMode), values.codeMode === "pending" || Boolean(values.code?.trim())].filter(Boolean).length, total: 2 },
    { group: "title-source", complete: [values.title, values.requestSource].filter((value) => Boolean(value?.trim())).length, total: 2 },
    { group: "effective-jurisdiction", complete: [values.effectiveDate, values.jurisdiction].filter(Boolean).length, total: 2 }
  ];
  const complete = checklist.reduce((total, item) => total + item.complete, 0);
  const progress = container.querySelector(".intake-progress-track");
  progress.setAttribute("aria-valuenow", String(complete));
  container.querySelector("#intake-progress-label").textContent = `${complete}/8`;
  container.querySelector("#intake-progress-bar").style.width = `${complete / 8 * 100}%`;
  for (const item of checklist) {
    const row = container.querySelector(`[data-checklist-group="${item.group}"]`);
    row.classList.toggle("complete", item.complete === item.total);
    row.querySelector(".intake-check").textContent = item.complete === item.total ? "✓" : "";
  }
}

function renderAttachments(container, disabled) {
  const list = container.querySelector("#attachment-list");
  const signature = JSON.stringify(draft.attachments.map(({ name, id, attached, removed, uncertain }) => [name, id, attached, removed, uncertain]));
  if (list.dataset.signature === signature) return;
  list.dataset.signature = signature;
  list.replaceChildren();
  for (const [index, attachment] of draft.attachments.entries()) {
    const row = document.createElement("li");
    const label = document.createElement("span");
    const state = attachment.removed ? "Removal pending save" : attachment.uncertain ? "Upload outcome unknown" : attachment.attached ? "Attached" : attachment.id ? "Uploaded; save to attach" : "Ready to upload";
    label.textContent = `${attachment.name} — ${state}`;
    const action = document.createElement("button");
    action.type = "button";
    action.className = "text-link";
    action.dataset.attachmentIndex = String(index);
    action.textContent = attachment.removed ? "Undo" : "Remove";
    action.disabled = disabled;
    row.append(label, action);
    list.append(row);
  }
}

async function loadDraft(container, id) {
  const current = draft;
  current.busy = true;
  current.error = "";
  updateView(container);
  try {
    const result = await api().get(id);
    if (!result.data || !result.rowVersion || !result.id) throw new Error("The API returned an incomplete case. The form was not loaded.");
    if (result.status !== "Draft") throw new Error("This case is not a draft. Editing submitted cases is not available on this screen.");
    current.saved = result;
    current.existing = { ...result.data, attachmentIds: result.attachments ? result.attachments.map((attachment) => attachment.id) : (result.data.attachmentIds || []) };
    current.attachments = result.attachments
      ? result.attachments.map((attachment) => ({ id: attachment.id, name: attachment.name, attached: true }))
      : current.existing.attachmentIds.map((attachmentId) => ({ id: attachmentId, name: attachmentId, attached: true }));
    current.values = fromCase(result.data);
    current.loaded = true;
    current.status = `Draft ${result.caseNumber || result.id} loaded.`;
    if (draft === current && container.querySelector("#new-case-form")) populate(container.querySelector("#new-case-form"), current.values);
  } catch (error) {
    current.error = error.message;
  } finally {
    current.busy = false;
    if (draft === current && container.querySelector("#new-case-form")) updateView(container);
  }
}

async function save(container, final) {
  const current = draft;
  const form = container.querySelector("#new-case-form");
  current.values = capture(form);
  const missing = validation(current.values, final);
  if (missing.length) {
    current.error = `${missing.join(". ")}.`;
    updateView(container);
    return;
  }
  current.busy = true;
  current.error = "";
  current.status = "";
  updateView(container);
  try {
    if (current.attachments.some((item) => item.uncertain && !item.removed)) throw new Error("An attachment upload has an unknown outcome. Check the API and remove it before retrying.");
    const client = api();
    for (const attachment of current.attachments) {
      if (attachment.removed || attachment.id) continue;
      try {
        const uploaded = await client.uploadAttachment(attachment.file, current.id || current.uploadKey);
        if (!uploaded.id) {
          attachment.uncertain = true;
          throw new Error("The API returned no attachment ID. Check the API before retrying.");
        }
        attachment.id = uploaded.id;
        attachment.name = uploaded.name || attachment.name;
        attachment.file = null;
      } catch (error) {
        if (error.uncertain) attachment.uncertain = true;
        throw new Error(`Could not upload ${attachment.name}: ${error.message}`);
      }
    }
    const payload = makePayload(current.values, current.existing, current.attachments);
    const result = final ? await api().submit(payload, current.saved) : await api().saveDraft(payload, current.saved);
    if (!result.id || !result.rowVersion) {
      current.loaded = false;
      throw new Error("The API returned an incomplete save response. Check the case before retrying to avoid creating a duplicate.");
    }
    current.saved = result;
    current.id = result.id;
    current.attachments = current.attachments.filter((item) => !item.removed).map((item) => ({ ...item, attached: true }));
    if (draft === current && container.querySelector("#new-case-form")) history.replaceState(null, "", `#new-case?id=${encodeURIComponent(result.id)}`);
    if (final && result.status !== "Open") {
      current.error = `Case ${result.caseNumber || result.id} was saved with status ${result.status || "unknown"}, not confirmed as submitted.`;
    } else if (!final && result.status !== "Draft") {
      current.submitted = true;
      current.error = `Case ${result.caseNumber || result.id} was saved with status ${result.status || "unknown"}, not confirmed as a draft. Reload the case before proceeding.`;
    } else {
      current.submitted = final;
      current.status = `Case ${result.caseNumber || result.id} ${final ? "submitted" : "saved as a draft"}.`;
    }
    if (result.sharePointError) current.error = `${current.status || `Case ${result.caseNumber || result.id} saved as ${result.status}.`} SharePoint: ${result.sharePointError}`;
  } catch (error) {
    current.error = error.message;
    if (error.uncertain && !current.saved) current.loaded = false;
  } finally {
    current.busy = false;
    if (draft === current && container.querySelector("#new-case-form")) updateView(container);
  }
}

export function mountNewCase(container) {
  const id = new URLSearchParams(location.hash.split("?")[1] || "").get("id");
  if (id !== draft.id) draft = createDraft(id);
  const form = container.querySelector("#new-case-form");
  populate(form, draft.values);
  updateView(container);
  form.addEventListener("input", () => { draft.values = capture(form); updateView(container); });
  form.addEventListener("change", () => { draft.values = capture(form); updateView(container); });
  container.querySelector("#case-files").addEventListener("change", (event) => {
    const files = Array.from(event.target.files);
    event.target.value = "";
    const problems = [];
    const blocked = /\.(exe|dll|msi|bat|cmd|com|scr|ps1|vbs|js|jse|wsf|hta|html|htm|svg)$/i;
    for (const file of files) {
      if (draft.attachments.filter((item) => !item.removed).length >= 25) problems.push(`${file.name}: the maximum is 25 files`);
      else if (!file.size || file.size > 25 * 1024 * 1024) problems.push(`${file.name}: file must be between 1 byte and 25 MB`);
      else if (blocked.test(file.name)) problems.push(`${file.name}: file type is not allowed by the API`);
      else draft.attachments.push({ name: file.name, file, attached: false });
    }
    draft.error = problems.join(". ");
    draft.status = "";
    updateView(container);
  });
  container.querySelector("#attachment-list").addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-attachment-index]");
    if (!button || draft.busy) return;
    const current = draft;
    const index = Number(button.dataset.attachmentIndex);
    const attachment = current.attachments[index];
    if (attachment.attached) {
      attachment.removed = !attachment.removed;
    } else if (attachment.id) {
      current.busy = true;
      current.error = "";
      updateView(container);
      try {
        await api().deleteAttachment(attachment.id);
        current.attachments.splice(index, 1);
      } catch (error) {
        current.error = `Could not remove ${attachment.name}: ${error.message}`;
      } finally {
        current.busy = false;
      }
    } else {
      current.attachments.splice(index, 1);
    }
    if (draft === current && container.querySelector("#new-case-form")) updateView(container);
  });
  form.addEventListener("submit", (event) => { event.preventDefault(); if (!draft.busy && draft.loaded && !draft.submitted) save(container, true); });
  container.querySelector("#save-draft").addEventListener("click", () => save(container, false));
  if (id && !draft.loaded && !draft.busy) loadDraft(container, id);
}
