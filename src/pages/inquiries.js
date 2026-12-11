import { button, field, heading, panel, select, textarea } from "../ui";

export function inquiries() {
  return `${heading("CASE INTAKE", "Inquiries & code revisions", "Capture inquiries, determine next steps, and assess code changes.")}
    <div class="content-grid"><div class="stack">${panel("Inquiry intake", "Record the details of the inquiry.", `<div class="fields">${field("Inquiry subject", "Enter subject")}${field("Requestor", "Enter name or organization")}${field("Received date", "", "date")}${field("Related code", "Enter code")}${textarea("Inquiry details", "Describe the question or request")}</div>`)}
    ${panel("Triage outcome & case linkage", "Determine how the inquiry should be handled.", `<div class="fields">${select("Triage outcome", ["Select outcome", "Respond to inquiry", "Link to existing case", "Open new case"], "Select outcome")}${field("Related case ID", "Enter case ID")}${textarea("Triage notes", "Document the next steps")}</div>${button("Open new case →", "new-case", "link-button")}`)}</div><aside>${panel("Code revision assessment", "Evaluate a potential code change.", `<div class="fields">${field("Current code", "Enter current code")}${field("Revised code", "Enter revised code")}${field("Effective date", "", "date")}${textarea("Impact assessment", "Describe the potential impact")}</div>`)}</aside></div>`;
}
