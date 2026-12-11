import { button, empty, field, heading, panel, select, textarea } from "../ui";
import { state } from "../state";

export function calculations() {
  const inputs = {
    "Drug / biological": ["Average sales price", "Dosage / billing unit", "Applicable percentage"],
    "Portable X-ray": ["Base service amount", "Transportation amount", "Setup amount"],
    "Blood product": ["Product acquisition cost", "Processing amount", "Billing units"],
    "Other non-RVU": ["Reference amount", "Adjustment", "Billing units"],
    "RVU": ["Work RVU", "Practice expense RVU", "Malpractice RVU", "Conversion factor"]
  };
  return `${heading("PRICING WORKSPACE", "Pricing calculations", "Review work-type-specific pricing inputs and jurisdictional allowances.", button("← Pricing case", "pricing-case"))}
    <div class="content-grid"><div class="stack">${panel("Calculation setup", "Select the pricing work type and applicable jurisdiction.", `<div class="fields">${select("Work type", Object.keys(inputs), state.workType, 'id="work-type"')}${select("Jurisdiction", ["Select jurisdiction", "Jurisdiction A", "Jurisdiction B", "Jurisdiction C", "Jurisdiction D"], "Select jurisdiction")}${field("Locality", "Enter locality")}${field("Effective date", "", "date")}</div>`)}
    ${panel(`${state.workType} inputs`, "Enter the information used to evaluate the proposed allowance.", `<div class="fields">${inputs[state.workType].map((name) => field(name, "Enter value", "number")).join("")}${textarea("Calculation notes", "Document assumptions and sources")}</div>`)}</div>
    <aside class="stack">${panel("Allowance results", "Jurisdiction and locality results", empty("Calculation rules and allowance data are not connected."))}${panel("Calculation guidance", "Before finalizing", `<ul class="check-list"><li>Confirm source data and units</li><li>Review the applicable jurisdiction</li><li>Document assumptions and methodology</li></ul>`)}</aside></div>`;
}
