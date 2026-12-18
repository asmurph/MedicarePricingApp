import { heading, panel } from "../ui";
import { getCaseAccessToken } from "../auth";
import { createCaseApi } from "../case-api.mjs";
import { invalidateWorkQueue } from "./work-queue";
import { validateCase } from "./new-case-validation.mjs";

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
  const editing = new URLSearchParams(location.hash.split("?")[1] || "").has("id");
  const actions = (suffix = "") => `<div class="form-actions"><button type="button" class="button secondary" id="cancel-case${suffix}" data-case-action="cancel">Cancel</button><button type="button" class="button secondary" id="save-draft${suffix}" data-case-action="save">Save draft</button><button type="submit" class="button primary" form="new-case-form" id="submit-case${suffix}" data-case-action="submit">${editing ? "Create case" : "Create pricing case"}</button></div>`;
  return `<div class="page-heading new-case-heading"><div><a class="back-link" href="#work-queue"><span aria-hidden="true">←</span> Back to work queue</a><div class="eyebrow">${editing ? "DRAFT · INITIAL INTAKE" : "NEW RECORD · INITIAL INTAKE"}</div><h1>${editing ? "Edit draft case" : "Open a pricing case"}</h1></div>${actions()}</div>
    <div id="case-message" class="case-message" role="status" aria-live="polite" hidden></div>
    <form id="new-case-form" novalidate>
      <div class="content-grid"><div class="stack">
        ${panel("1 Request classification", "Required", `<div class="fields fields-three">
          ${choice("requestType", "Request type *", [["", "Select…"], ["CR", "CR"], ["TDLR", "TDLR"], ["Internal Inquiry", "Internal inquiry"], ["External inquiry", "External inquiry"], ["Reconsideration Request", "Reconsideration request"], ["Senior Leadership Request", "Senior leadership request"], ["CMS Request", "CMS request"], ["DOJ", "DOJ"], ["OIG", "OIG"], ["UPIC", "UPIC"], ["FOIA", "FOIA"]])}
          ${choice("workType", "Work type *", options(["Ambulatory Surgical Center", "Blood products", "Category 3 Codes", "Clinical Lab", "Critical Access Hospital", "Drugs/biologicals", "Indicator 1", "MPFS/RU", "Portable X-ray", "Radio Pharmaceuticals", "TPNIES"]))}
          ${choice("priority", "Priority *", options(["Medium", "High", "Low"]))}
          ${choice("requestSource", "Request source *", options(["CMS", "Contractor", "Internal"]))}
          ${text("title", "Case title *", 200)}
          ${text("assignee", "Requested by", 100)}
          ${text("dateReceived", "Date received", null, "date")}
        </div>`, "required-panel")}
        ${panel("2 Code and service identification", "", `<div class="code-mode"><label class="code-choice selected"><input type="radio" name="codeMode" value="assigned" checked><span><strong>Assigned code</strong><small>A CPT / HCPCS code exists</small></span></label><label class="code-choice"><input type="radio" name="codeMode" value="pending"><span><strong>Code pending</strong><small>Code not yet assigned</small></span></label></div><div class="fields fields-three code-fields">
          ${text("code", "Primary CPT / HCPCS code *", 5)}
          ${text("descriptor", "Descriptor", 500)}
          ${text("parenthetical", "Parenthetical or CPT instruction", 500)}
          ${text("manufacturer", "Manufacturer or developer", 200)}
          ${text("product", "Technology or product name", 200)}
          ${choice("siteOfService", "Site of service", options(["Facility", "Nonfacility", "Both"]))}
        </div>`)}
        ${panel("3 Timing, jurisdiction, and assignment", "", `<div class="fields fields-three">
          ${text("effectiveDate", "Effective date *", null, "date")}
          ${choice("jurisdiction", "Jurisdiction *", options(["JH", "JL", "JN", "ALL"]))}
          ${text("dueDate", "Due date", null, "date")}
          ${choice("assigneeTeam", "Assigned staff", [["", "Unassigned"], ["Medicare Pricing", "Medicare Pricing"], ["Technology Assessment", "Technology Assessment"], ["Pricing Calculations", "Pricing Calculations"]])}
          ${choice("initialStatus", "Initial status *", [["", "Unassigned"], ["Intake", "Intake"], ["Review", "Review"], ["Assigned", "Assigned"]])}
          ${choice("urgent", "Urgent or time-sensitive", [["", "No"], ["yes", "Yes"]])}
        </div>`)}
        ${panel("4 Assignment and conditional routing plan", "Rules-driven", `<div class="routing-questions fields fields-three">
          ${choice("clinicalJudgment", "Does the case require clinical judgment?", [["no", "No"], ["yes", "Yes"]])}
          ${choice("novelTechnology", "New or novel technology?", [["no", "No"], ["yes", "Yes"]])}
          ${choice("methodologyChanges", "Methodology substantially changes?", [["no", "No"], ["yes", "Yes"]])}
        </div>${area("routingRationale", "Routing rationale", 2000)}<div class="routing-assessments"><span>Technology assessment: <strong>Not required</strong></span><span>CMD review: <strong>Not required</strong></span></div>
        <div class="work-portions"><div class="work-portions-head"><span>#</span><span>WORK PORTION</span><span>APPLICABILITY</span><span>ASSIGNED TEAM</span><span>ASSIGNED STAFF</span><span>DUE</span><span>DEPENDENCY</span></div>${[
          ["1","Intake validation","Required","—"],["2","Code evaluation","Required","Intake validation"],["3","Technology assessment","Not required","Code evaluation"],["4","Pricing methodology and calculation","Required","Technology assessment"],["5","Methodology approval","Not required","Pricing methodology and calculation"],["6","CMD review","Not required","Methodology approval"],["7","Independent quality review","Required","CMD review"],["8","Systems implementation","Required","Independent quality review"]
        ].map(([num,name,status,dependency]) => `<div class="work-row"><span>${num}</span><strong>${name}</strong><span class="applicable ${status === "Required" ? "required" : ""}">${status}</span><select name="workTeam${num}" aria-label="${name} team"><option value="">Select team...</option><option>Medicare Pricing</option><option>Technology Assessment</option><option>Pricing Calculations</option></select><input name="workStaff${num}" type="text" placeholder="Enter staff" aria-label="${name} assigned staff"><input name="workDue${num}" type="date" aria-label="${name} due date"><span class="dependency">${dependency}</span></div>`).join("")}</div>
        <label class="check-field"><input type="checkbox" name="notifyTeams" checked><span>Notify assigned teams on creation</span></label><label class="check-field"><input type="checkbox" name="lockRouting" checked><span>Lock routing after intake validation</span></label>`)}
        ${panel("5 Initial context and supporting information", "Optional at intake", `<label class="field wide"><span>Issue summary</span><textarea name="issueSummary" rows="4" maxlength="4000"></textarea></label><div class="fields supporting-fields">${text("comparatorCodes", "Known comparator codes", 500)}${text("specialInstructions", "Special instructions", 2000)}</div><div class="attachment-section"><div class="drop-zone" id="drop-zone"><span>Drag and drop documents or images here, or</span> <label for="case-files" class="browse-link">browse</label><input type="file" id="case-files" multiple></div><ul id="attachment-list" class="attachment-list" aria-label="Selected attachments"></ul></div>`)}
        <div><div id="case-message-bottom" class="case-message" aria-hidden="true" hidden></div>${actions("-bottom")}</div>
      </div><aside class="stack">
        ${panel("Intake readiness", `<strong id="intake-progress-label">0/8</strong>`, `<div class="intake-progress-track" role="progressbar" aria-label="Intake readiness" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"><span id="intake-progress-bar"></span></div><ul class="intake-checklist">
          <li data-checklist-group="classification"><span class="intake-check"></span><span>Request classified</span></li><li data-checklist-group="title"><span class="intake-check"></span><span>Case title entered</span></li><li data-checklist-group="code"><span class="intake-check"></span><span>Code identified</span></li><li data-checklist-group="effective"><span class="intake-check"></span><span>Effective date set</span></li><li data-checklist-group="jurisdiction"><span class="intake-check"></span><span>Jurisdiction selected</span></li><li data-checklist-group="routing"><span class="intake-check"></span><span>Routing questions answered</span></li><li data-checklist-group="teams"><span class="intake-check"></span><span>Teams assigned</span></li><li data-checklist-group="context"><span class="intake-check"></span><span>Initial context (optional)</span></li>
        </ul>`, "intake-readiness-panel")}
        ${panel("System-created audit fields", "", `<div class="audit-fields"><div class="detail-line"><span>Case ID</span><strong id="audit-case-id">Generated on creation</strong></div><div class="detail-line"><span>Created by</span><strong>Current user</strong></div><div class="detail-line"><span>Created date</span><strong>Today</strong></div><div class="detail-line"><span>Initial status</span><strong id="audit-initial-status">Unassigned</strong></div><div class="detail-line"><span>Revision</span><strong>1</strong></div></div>`)}
        ${panel("What happens next", "", `<ol class="next-steps"><li>Case ID is generated</li><li>Routing plan creates work portions</li><li>Assigned teams are notified</li></ol>`)}
      </aside></div>
          </form>
      <dialog id="matching-dates-dialog" class="case-date-dialog" aria-labelledby="matching-dates-title" aria-describedby="matching-dates-description">
        <h2 id="matching-dates-title">Confirm matching dates</h2>
        <p id="matching-dates-description">The Effective Date and Due Date are the same. Are you sure you want to continue?</p>
        <div class="form-actions case-date-dialog-actions">
          <button type="button" class="button secondary" data-date-confirm="cancel">No, review dates</button>
          <button type="button" class="button primary" data-date-confirm="continue">Yes, continue</button>
        </div>
      </dialog>`;
}

function api() {
  return createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getCaseAccessToken });
}

function capture(form) {
  const values = {};
  for (const element of form.elements) {
    if (!element.name) continue;
    if (element.type === "radio") {
      if (element.checked) values[element.name] = element.value;
    } else {
      values[element.name] = element.type === "checkbox" ? element.checked : element.value;
    }
  }
  return values;
}

function populate(form, values) {
  for (const element of form.elements) {
    if (!element.name || !(element.name in values)) continue;
    if (element.type === "checkbox") element.checked = Boolean(values[element.name]);
    else if (element.type === "radio") element.checked = element.value === values[element.name];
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
    ...Object.fromEntries((data.workPortions || []).flatMap((portion) => [
      [`workTeam${portion.portionNumber}`, portion.assignedTeam || ""],
      [`workDue${portion.portionNumber}`, portion.dueDate || ""]
    ])),
    codeMode: data.codeMode || (data.code ? "assigned" : "pending"),
    urgent: data.urgent ? "yes" : "",
    clinicalJudgment: data.routing?.clinicalJudgment ? "yes" : "no",
    novelTechnology: data.routing?.novelTechnology ? "yes" : "no",
    methodologyChanges: data.routing?.methodologyChanges ? "yes" : "no",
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
    assigneeTeam: nullable("assigneeTeam"), initialStatus: nullable("initialStatus"),
    urgent: Boolean(values.urgent),
    routing: {
      clinicalJudgment: values.clinicalJudgment === "yes", novelTechnology: values.novelTechnology === "yes",
      methodologyChanges: values.methodologyChanges === "yes", rationale: nullable("routingRationale")
    },
    workPortions: Array.from({ length: 8 }, (_, index) => ({
      portionNumber: index + 1,
      assignedTeam: nullable(`workTeam${index + 1}`),
      dueDate: nullable(`workDue${index + 1}`)
    })),
    notifyTeams: Boolean(values.notifyTeams), lockRouting: Boolean(values.lockRouting),
    issueSummary: nullable("issueSummary"), comparatorCodes: nullable("comparatorCodes"),
    specialInstructions: nullable("specialInstructions"), attachmentIds: attachments.filter((item) => !item.removed).map((item) => item.id)
  };
}

function updateView(container) {
  for (const message of container.querySelectorAll("#case-message, #case-message-bottom")) {
    message.hidden = !draft.status && !draft.error;
    message.classList.toggle("error", Boolean(draft.error));
    if (message.id === "case-message") message.setAttribute("role", draft.error ? "alert" : "status");
    message.textContent = draft.error || draft.status;
  }
  const form = container.querySelector("#new-case-form");
  updateIntakeReadiness(container, capture(form));
  const disabled = draft.busy || !draft.loaded || draft.submitted;
  renderAttachments(container, disabled);
  for (const input of form.elements) {
    if (input.dataset.caseAction === "cancel") continue;
    input.disabled = disabled || input.hasAttribute("data-unavailable") || (input.name === "code" && form.elements.codeMode.value === "pending");
  }
  container.querySelectorAll('[data-case-action="save"]').forEach((button) => {
    button.disabled = disabled;
    button.textContent = draft.saved ? "Update draft" : "Save draft";
  });
  container.querySelectorAll('[data-case-action="submit"]').forEach((button) => { button.disabled = disabled; });
  container.querySelector("#audit-case-id").textContent = draft.saved
    ? draft.saved.caseNumber || draft.saved.id
    : "Generated on creation";
  container.querySelector("#audit-initial-status").textContent = draft.saved?.status || "Unassigned";
}

function updateIntakeReadiness(container, values) {
  const checklist = [
    { group: "classification", complete: Boolean(values.requestType && values.workType && values.requestSource) },
    { group: "title", complete: Boolean(values.title?.trim()) },
    { group: "code", complete: Boolean(values.codeMode === "pending" || values.code?.trim()) },
    { group: "effective", complete: Boolean(values.effectiveDate) },
    { group: "jurisdiction", complete: Boolean(values.jurisdiction) },
    { group: "routing", complete: Boolean(values.clinicalJudgment && values.novelTechnology && values.methodologyChanges) },
    { group: "teams", complete: Boolean(values.assigneeTeam) },
    { group: "context", complete: true }
  ];
  const complete = checklist.filter((item) => item.complete).length;
  const progress = container.querySelector(".intake-progress-track");
  progress.setAttribute("aria-valuenow", String(complete));
  container.querySelector("#intake-progress-label").textContent = `${complete}/8`;
  container.querySelector("#intake-progress-bar").style.width = `${complete / 8 * 100}%`;
  for (const item of checklist) {
    const row = container.querySelector(`[data-checklist-group="${item.group}"]`);
    row.classList.toggle("complete", item.complete);
    row.querySelector(".intake-check").textContent = item.complete ? "✓" : "";
  }
}

function renderAttachments(container, disabled) {
  const list = container.querySelector("#attachment-list");
  const signature = JSON.stringify([disabled, draft.attachments.map(({ name, id, attached, removed, uncertain }) => [name, id, attached, removed, uncertain])]);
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
    const result = await api().getDraft(id);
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

  function confirmMatchingDates(container) {
    const dialog = container.querySelector("#matching-dates-dialog");
    return new Promise((resolve) => {
      let answered = false;
      const finish = (confirmed) => {
        if (answered) return;
        answered = true;
        dialog.removeEventListener("close", onClose);
        dialog.querySelectorAll("[data-date-confirm]").forEach(button => button.removeEventListener("click", onClick));
        if (dialog.open) dialog.close();
        resolve(confirmed);
      };
      const onClick = (event) => finish(event.currentTarget.dataset.dateConfirm === "continue");
      const onClose = () => finish(false);
      dialog.querySelectorAll("[data-date-confirm]").forEach(button => button.addEventListener("click", onClick));
      dialog.addEventListener("close", onClose);
      dialog.showModal();
      dialog.querySelector('[data-date-confirm="cancel"]').focus();
    });
  }
  async function save(container, final) {
  const current = draft;
  const form = container.querySelector("#new-case-form");
  current.values = capture(form);
  const missing = validateCase(current.values);
  if (missing.length) {
    current.error = `${missing.join(". ")}.`;
    updateView(container);
    return;
  }
    if (current.values.effectiveDate && current.values.dueDate && current.values.effectiveDate === current.values.dueDate) {
      const confirmed = await confirmMatchingDates(container);
      if (!confirmed || draft !== current || current.busy || !current.loaded || current.submitted) return;
      // Capture again in case another UI event changed the form while the dialog was open.
      current.values = capture(form);
      if (current.values.effectiveDate !== current.values.dueDate) return;
    }
  current.busy = true;
  current.error = "";
  current.status = "";
  updateView(container);
  try {
    if (current.attachments.some((item) => item.uncertain)) throw new Error("An attachment operation has an unknown outcome. Reload the draft before retrying.");
    if (final && current.attachments.some((item) => !item.attached || item.removed)) throw new Error("Save attachment changes as a draft before submitting.");
    const client = api();
    const payload = makePayload(current.values, current.existing, current.attachments);
    const result = final ? await client.submit(payload, current.saved) : await client.saveDraft(payload, current.saved);
    if (!result.id || !result.rowVersion) {
      current.loaded = false;
      throw new Error("The API returned an incomplete save response. Check the case before retrying to avoid creating a duplicate.");
    }
    current.saved = result;
    current.id = result.id;
    invalidateWorkQueue();
    if (draft === current && container.querySelector("#new-case-form")) history.replaceState(null, "", `#new-case?id=${encodeURIComponent(result.id)}`);
    if (final && result.status !== "Open") {
      current.error = `Case ${result.caseNumber || result.id} was saved with status ${result.status || "unknown"}, not confirmed as submitted.`;
    } else if (!final && result.status !== "Draft") {
      current.submitted = true;
      current.error = `Case ${result.caseNumber || result.id} was saved with status ${result.status || "unknown"}, not confirmed as a draft. Reload the case before proceeding.`;
    } else {
      if (!final) {
        for (const attachment of current.attachments) {
          try {
            if (attachment.removed && attachment.attached) {
              await client.deleteAttachment(attachment.id, current.id);
            } else if (!attachment.removed && !attachment.id) {
              const uploaded = await client.uploadAttachment(attachment.file, current.id);
              if (!uploaded.id) {
                attachment.uncertain = true;
                throw new Error("The API returned no attachment ID. Reload the draft before retrying.");
              }
              attachment.id = uploaded.id;
              attachment.name = uploaded.name || attachment.name;
              attachment.file = null;
              attachment.attached = true;
            }
          } catch (error) {
            if (error.uncertain || attachment.uncertain) {
              attachment.uncertain = true;
              current.loaded = false;
            }
            throw new Error(`Draft ${result.caseNumber || result.id} was saved, but attachment ${attachment.name} could not be updated: ${error.message}`);
          }
        }
        current.attachments = current.attachments.filter((item) => !item.removed);
      }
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
  container.querySelectorAll('[data-case-action="cancel"]').forEach((button) => {
    button.addEventListener("click", () => { location.hash = "work-queue"; });
  });
  container.querySelectorAll('input[name="codeMode"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      container.querySelectorAll(".code-choice").forEach((choice) => choice.classList.toggle("selected", choice.querySelector("input").checked));
    });
  });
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
        await api().deleteAttachment(attachment.id, current.id);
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
  container.querySelectorAll('[data-case-action="save"]').forEach((button) => {
    button.addEventListener("click", () => save(container, false));
  });
  if (id && !draft.loaded && !draft.busy) loadDraft(container, id);
}
