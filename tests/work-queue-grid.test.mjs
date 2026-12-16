import { test } from "node:test";
import assert from "node:assert/strict";
import { getCasePage } from "../src/pages/work-queue-grid.mjs";

const settings = { query: "", stage: "All stages", sortKey: "", sortDirection: "ascending", page: 1, pageSize: 10 };
const cases = Array.from({ length: 23 }, (_, index) => ({
  id: `case-${index + 1}`,
  service: `Service ${index + 1}`,
  code: `A${index + 1}`,
  stage: index < 12 ? "Draft" : "Review",
  priority: ["Low", "High", "Medium"][index % 3],
  due: `2026-12-${String(index + 1).padStart(2, "0")}`
}));

test("paginates filtered cases and clamps pages after the result set shrinks", () => {
  const second = getCasePage(cases, { ...settings, page: 2 });
  assert.equal(second.total, 23);
  assert.equal(second.pageCount, 3);
  assert.deepEqual([second.start, second.end, second.rows[0].id], [11, 20, "case-11"]);
  const filtered = getCasePage(cases, { ...settings, stage: "Review", page: 3 });
  assert.deepEqual([filtered.total, filtered.page, filtered.start, filtered.end], [11, 2, 11, 11]);
  const empty = getCasePage(cases, { ...settings, query: "not found", page: 2 });
  assert.deepEqual([empty.total, empty.page, empty.start, empty.end], [0, 1, 0, 0]);
});

test("sorts before pagination in either direction and keeps missing values last", () => {
  const input = [{ id: "3", due: null }, { id: "2", due: "2026-12-20" }, { id: "1", due: "2026-01-02" }];
  const ascending = getCasePage(input, { ...settings, sortKey: "due", pageSize: 2 });
  const descending = getCasePage(input, { ...settings, sortKey: "due", sortDirection: "descending", pageSize: 3 });
  assert.deepEqual(ascending.rows.map((item) => item.id), ["1", "2"]);
  assert.deepEqual(descending.rows.map((item) => item.id), ["2", "1", "3"]);
});

test("sorts priority by urgency and service ties by code", () => {
  const input = [
    { service: "Same", code: "B", priority: "Low" },
    { service: "Same", code: "A", priority: "High" },
    { service: "Other", code: "C", priority: "Medium" }
  ];
  assert.deepEqual(getCasePage(input, { ...settings, sortKey: "priority" }).rows.map((item) => item.priority), ["High", "Medium", "Low"]);
  assert.deepEqual(getCasePage(input, { ...settings, sortKey: "service" }).rows.map((item) => item.code), ["C", "A", "B"]);
});
