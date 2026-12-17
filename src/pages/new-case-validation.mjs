export function validateCase(values) {
  const required = [
    ["requestType", "Request type"], ["workType", "Work type"], ["priority", "Priority"],
    ["requestSource", "Request source"], ["title", "Case title"],
    ["effectiveDate", "Effective date"], ["jurisdiction", "Jurisdiction"], ["initialStatus", "Initial status"]
  ];
  if (values.codeMode === "assigned") required.push(["code", "CPT / HCPCS code"]);

  const selects = new Set(["requestType", "workType", "priority", "requestSource", "jurisdiction", "initialStatus"]);
  const errors = required.filter(([name]) => {
    const value = values[name]?.trim();
    return !value || (selects.has(name) && /^select(?:\.{3}|…)?$/i.test(value));
  }).map(([, label]) => `${label} is required`);
  if (values.codeMode === "assigned" && values.code?.trim() && !/^[a-z0-9]{5}$/i.test(values.code.trim())) errors.push("CPT / HCPCS code must contain 5 letters or digits");
  if (values.dueDate && values.dateReceived && values.dueDate < values.dateReceived) errors.push("Due date cannot be before date received");
  return errors;
}
