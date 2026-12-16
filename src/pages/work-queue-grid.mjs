const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const priorityOrder = { high: 0, medium: 1, low: 2 };

export function getCasePage(cases, { query, stage, sortKey, sortDirection, page, pageSize }) {
  const search = query.trim().toLowerCase();
  const filtered = cases.filter((item) =>
    Object.values(item).join(" ").toLowerCase().includes(search) &&
    (stage === "All stages" || item.stage === stage)
  );
  if (sortKey) {
    filtered.sort((a, b) => {
      const left = a[sortKey];
      const right = b[sortKey];
      if (!left || !right) return left ? -1 : right ? 1 : 0;
      let comparison;
      if (sortKey === "priority") {
        comparison = (priorityOrder[String(left).toLowerCase()] ?? 3) - (priorityOrder[String(right).toLowerCase()] ?? 3);
        if (!comparison) comparison = collator.compare(String(left), String(right));
      } else {
        comparison = collator.compare(String(left), String(right));
      }
      if (!comparison && sortKey === "service") comparison = collator.compare(String(a.code || ""), String(b.code || ""));
      return sortDirection === "descending" ? -comparison : comparison;
    });
  }
  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.max(1, Math.min(page, pageCount));
  const start = (currentPage - 1) * pageSize;
  return { rows: filtered.slice(start, start + pageSize), total, pageCount, page: currentPage, start: total ? start + 1 : 0, end: Math.min(start + pageSize, total) };
}
