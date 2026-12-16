import { badge, button, escapeHtml, heading, panel, select, table } from "../ui";

const WORK = {
  "RVU": { method: "RVU-based", formula: "(Work RVU × Work GPCI + PE RVU × PE GPCI + MP RVU × MP GPCI) × CF" },
  "Drugs/biologicals": { method: "WAC + 3%", formula: "source price × units × 1.03" },
  "Portable X-ray": { method: "AIF years 1–4", formula: "prior-year payment × (1 + AIF)" },
  "Blood products": { method: "Reasonable cost", formula: "reported cost ÷ units" },
  "Other non-RVU": { method: "Cost analysis", formula: "direct cost + indirect allocation" }
};

const values = {
  work: "RVU", effectiveDate: "2026-10-01",
  w: "1.5", mp: "0.08", fpe: "0.75", npe: "1.2", cf: "33.4",
  sourcePrice: "", units: "1", adjustment: ""
};

const input = (name, label, type = "number") =>
  `<label class="field"><span>${label}</span><input name="${name}" type="${type}"${type === "number" ? ' step="0.01"' : ""} value="${escapeHtml(values[name])}"></label>`;

function allowance(expense) {
  const inputs = [values.w, values.mp, values[expense], values.cf];
  if (inputs.some((value) => value.trim() === "" || !Number.isFinite(Number(value)))) return "—";
  return `$${((Number(values.w) + Number(values[expense]) + Number(values.mp)) * Number(values.cf)).toFixed(2)}`;
}

export function calculations() {
  const selected = WORK[values.work];
  const calculationFields = values.work === "RVU"
    ? `${input("w", "Work RVU")}${input("mp", "Malpractice RVU")}${input("fpe", "Facility PE RVU")}${input("npe", "Nonfacility PE RVU")}${input("cf", "Conversion factor")}`
    : `${input("sourcePrice", "Source price")}${input("units", "Units")}${input("adjustment", "Adjustment", "text")}`;

  return `${heading("CALCULATION WORKSPACE", "Pricing calculations", "Apply the approved rule, then review allowances by jurisdiction.", button("← Pricing case", "pricing-case"))}
    <div class="content-grid"><div class="stack">
      ${panel("1 Select the pricing rule", "", `<div class="fields">
        ${select("Work type", Object.keys(WORK), values.work, 'id="calculation-work-type"')}
        <label class="field"><span>Methodology</span><input value="${escapeHtml(selected.method)}" disabled></label>
        ${input("effectiveDate", "Formula effective date", "date")}
      </div><div class="inline-note">${escapeHtml(selected.formula)}</div>
      <div class="details-grid footnote"><div><span>Source</span><strong>Approved fee schedule inputs</strong></div><div><span>Eligibility</span><strong>Applies to active codes</strong></div><div><span>Review</span><strong>Independent QA required</strong></div></div>`)}
      ${panel("2 Case calculation sheet", "", `${badge("Draft", "neutral")}<div class="fields footnote">${calculationFields}</div>`)}
      ${panel("3 Allowances by jurisdiction and locality", "", `${table(["Jurisdiction", "Locality", "Work GPCI", "PE GPCI", "MP GPCI", "Facility", "Nonfacility"], [], "Locality GPCIs are not connected.")}`)}
    </div><aside class="stack">
      ${panel("Results", "National estimates assume GPCIs of 1.0; preview only.", `<div class="detail-line"><span>National facility</span><strong id="facility-result">${values.work === "RVU" ? allowance("fpe") : "—"}</strong></div><div class="detail-line"><span>National nonfacility</span><strong id="nonfacility-result">${values.work === "RVU" ? allowance("npe") : "—"}</strong></div>`)}
      ${panel("Required controls", "", `<ul class="check-list"><li>Rule selected</li></ul><p class="muted">Confirm input sources, locality GPCIs and independent review before finalizing.</p>`)}
    </aside></div>`;
}

export function mountCalculations(container, render) {
  container.querySelector("#calculation-work-type").addEventListener("change", (event) => {
    values.work = event.target.value;
    render();
    container.querySelector("#calculation-work-type").focus();
  });
  container.querySelectorAll(".page input[name]").forEach((element) => {
    element.addEventListener("input", () => {
      values[element.name] = element.value;
      if (values.work === "RVU") {
        container.querySelector("#facility-result").textContent = allowance("fpe");
        container.querySelector("#nonfacility-result").textContent = allowance("npe");
      }
    });
  });
}
