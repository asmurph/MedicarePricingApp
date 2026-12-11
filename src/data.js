export const cases = [
  { id: "PC-2026-0142", code: "J3490", service: "Unclassified drug review", type: "Drug / biological", stage: "Under review", priority: "High", due: "Aug 14, 2026" },
  { id: "PC-2026-0138", code: "A0999", service: "Portable imaging services", type: "Portable X-ray", stage: "Comparator analysis", priority: "High", due: "Aug 18, 2026" },
  { id: "PC-2026-0131", code: "P9016", service: "Blood product allowance", type: "Blood product", stage: "Medical director review", priority: "Medium", due: "Aug 21, 2026" },
  { id: "PC-2026-0126", code: "A9270", service: "New technology assessment", type: "Other non-RVU", stage: "Implementation QA", priority: "Medium", due: "Aug 28, 2026" },
  { id: "PC-2026-0119", code: "99214", service: "Professional service review", type: "RVU", stage: "Under review", priority: "Low", due: "Sep 04, 2026" }
];

export const requirements = [
  ["REQ-01", "Case intake", "Capture and classify new pricing requests", "Intake", "Open new case"],
  ["REQ-02", "Case management", "Track case status, ownership and deadlines", "Workflow", "Pricing case"],
  ["REQ-03", "Technology assessment", "Document clinical evidence and comparators", "Assessment", "Technology assessment"],
  ["REQ-04", "Pricing", "Support work-type-specific pricing inputs", "Calculation", "Pricing calculations"],
  ["REQ-05", "Implementation", "Record determinations and implementation actions", "Outcome", "Pricing case"],
  ["REQ-06", "Release management", "Track revisions and code lineage", "Revision", "Release revisions"]
];
