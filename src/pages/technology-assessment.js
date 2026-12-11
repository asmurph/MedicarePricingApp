import { button, field, heading, panel, select, textarea } from "../ui";
import { state } from "../state";

const techTabs = ["Technology profile", "Clinical evidence", "Comparator analysis", "Resource utilization", "Documentation", "Implementation review"];
function techContent() {
  const content = {
    "Technology profile": ["Describe the technology and its intended use.", `<div class="fields">${field("Technology / product name", "Enter name")}${field("Manufacturer", "Enter manufacturer")}${field("HCPCS / CPT code", "Enter code")}${select("Technology category", ["Select category", "Drug / biological", "Device", "Service", "Other"], "Select category")}${textarea("Technology description", "Describe the technology and intended use")}</div>`],
    "Clinical evidence": ["Summarize available clinical information and evidence.", `<div class="fields">${field("Evidence source", "Enter source or citation")}${select("Evidence status", ["Not reviewed", "In review", "Reviewed"], "Not reviewed")}${textarea("Clinical evidence summary", "Summarize findings and limitations")}</div>`],
    "Comparator analysis": ["Identify and compare relevant technologies or services.", `<div class="fields">${field("Comparator", "Enter comparator")}${field("Comparator code", "Enter code")}${textarea("Comparison and rationale", "Describe similarities, differences, and rationale")}</div>`],
    "Resource utilization": ["Document the resources needed to provide the service.", `<div class="fields">${field("Setting of care", "Enter setting")}${field("Resource category", "Enter resource category")}${textarea("Resource utilization notes", "Describe staffing, supplies, time, or other resources")}</div>`],
    "Documentation": ["Review supporting documentation and references.", `<div class="fields">${field("Document or reference", "Enter title")}${field("Source", "Enter source")}${textarea("Documentation notes", "Summarize supporting material")}</div><div class="inline-note">Document uploads are not connected in this preview.</div>`],
    "Implementation review": ["Consider implementation requirements and outstanding questions.", `<div class="fields">${select("Review status", ["Not started", "In progress", "Complete"], "Not started")}${field("Review owner", "Enter owner")}${textarea("Implementation considerations", "Describe dependencies and next steps")}</div>`]
  };
  const [description, body] = content[state.techTab];
  return panel(state.techTab, description, body);
}
export function technology() {
  return `${heading("CASE WORKSPACE / ASSESSMENT", "Technology assessment", "Review the clinical, operational, and comparative evidence for pricing.", button("← Pricing case", "pricing-case"))}<div class="section-layout"><div class="section-nav"><div class="section-label">ASSESSMENT SECTIONS</div>${techTabs.map((item, index) => `<button type="button" class="${item === state.techTab ? "active" : ""}" data-tech-tab="${item}"><span>${index + 1}</span>${item}</button>`).join("")}</div><div>${techContent()}<p class="muted footnote">Assessment entries are for preview only and are not saved.</p></div></div>`;
}
