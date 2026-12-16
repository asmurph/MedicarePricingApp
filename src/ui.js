export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
export const button = (text, route, kind = "secondary") => `<button class="button ${kind}" type="button" data-route="${route}">${text}</button>`;
export const badge = (text, tone = "") => `<span class="badge ${tone}">${text}</span>`;
export const panel = (title, subtitle, content, extra = "") => `<section class="panel ${extra}"><div class="panel-heading"><div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ""}</div></div>${content}</section>`;
export const field = (label, placeholder = "", type = "text") => `<label class="field"><span>${label}</span><input type="${type}" placeholder="${placeholder}"></label>`;
export const select = (label, options, selected, attribute = "") => `<label class="field"><span>${label}</span><select ${attribute}>${options.map((option) => `<option${option === selected ? " selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select></label>`;
export const textarea = (label, placeholder) => `<label class="field wide"><span>${label}</span><textarea rows="3" placeholder="${placeholder}"></textarea></label>`;
export const empty = (message) => `<div class="empty">${message}</div>`;
export const notice = `<div class="demo-notice"><strong>Preview workspace</strong><span>Illustrative data only. Changes are not saved or submitted.</span></div>`;

export function heading(eyebrow, title, description, action = "") {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}

export function table(headers, rows, noResults = "No matching records.") {
  return `<div class="table-wrap"><table><thead><tr>${headers.map((header) => typeof header === "string" ? `<th scope="col">${header}</th>` : `<th scope="col"${header.direction ? ` aria-sort="${header.direction}"` : ""}><button type="button" class="sort-header" data-case-sort="${header.key}">${escapeHtml(header.label)} <span aria-hidden="true">${header.direction === "ascending" ? "▲" : header.direction === "descending" ? "▼" : "↕"}</span></button></th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${headers.length}" class="no-results">${noResults}</td></tr>`}</tbody></table></div>`;
}

export function caseRows(items) {
  return items.map((item) => [
    `<button class="text-link" type="button" data-route="pricing-case" data-case-id="${escapeHtml(item.id ?? "")}">${escapeHtml(item.id ?? "—")}</button>`,
    `<strong>${escapeHtml(item.service || "—")}</strong><span class="subtext">${escapeHtml(item.code || "—")}</span>`,
    escapeHtml(item.type || "—"),
    badge(escapeHtml(item.stage || "—"), "blue"),
    badge(escapeHtml(item.priority || "—"), item.priority === "High" ? "amber" : "neutral"),
    escapeHtml(item.due || "—")
  ]);
}
