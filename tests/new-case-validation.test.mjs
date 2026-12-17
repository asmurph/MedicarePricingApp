import { test } from "node:test";
import assert from "node:assert/strict";
import { validateCase } from "../src/pages/new-case-validation.mjs";

const valid = {
  requestType: "CR", workType: "Clinical Lab", priority: "High", requestSource: "CMS",
  title: "Test case", effectiveDate: "2026-12-16", jurisdiction: "JH", initialStatus: "Intake",
  codeMode: "assigned", code: "A1234"
};

test("requires every marked field and rejects select placeholders", () => {
  assert.deepEqual(validateCase({ codeMode: "assigned", requestType: "Select...", priority: "Select…" }), [
    "Request type is required", "Work type is required", "Priority is required", "Request source is required",
    "Case title is required", "Effective date is required", "Jurisdiction is required", "Initial status is required",
    "CPT / HCPCS code is required"
  ]);
});

test("accepts complete forms and makes the code optional only when pending", () => {
  assert.deepEqual(validateCase(valid), []);
  assert.deepEqual(validateCase({ ...valid, codeMode: "pending", code: "" }), []);
  assert.deepEqual(validateCase({ ...valid, code: "" }), ["CPT / HCPCS code is required"]);
});

test("continues validating assigned code format and date order", () => {
  assert.deepEqual(validateCase({ ...valid, code: "12", dateReceived: "2026-12-16", dueDate: "2026-12-15" }), [
    "CPT / HCPCS code must contain 5 letters or digits", "Due date cannot be before date received"
  ]);
});
