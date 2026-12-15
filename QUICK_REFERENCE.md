# Quick Reference Card

## CRUD Operations Cheat Sheet

### CREATE
```javascript
// Create case
await api.create({
  title: "Case Title",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "CMS",
  effectiveDate: "2024-01-15",
  jurisdiction: "JH"
});
// Returns: { id: "...", title: "...", ... }
```

### READ
```javascript
// Get single case
await api.get("case-id-123");
// Returns: { id: "...", title: "...", ... }

// Get all cases
await api.list();
// Returns: [{ id: "...", ... }, { id: "...", ... }, ...]
```

### UPDATE
```javascript
// Update case
await api.update("case-id-123", {
  priority: "High",
  issueSummary: "Updated..."
});
```

### SUBMIT
```javascript
// Submit as draft
await api.submitDraft("case-id-123", {
  title: "...",
  code: "...",
  // ... fields
});

// Submit as completed
await api.submitCompleted("case-id-123", {
  title: "...",
  code: "...",
  // ... all required fields
});
```

### DELETE
```javascript
// Delete case
await api.delete("case-id-123");
// Returns: null
```

---

## Field Reference

### Required Fields (all operations)
| Field | Type | Valid Values |
|-------|------|--------------|
| title | string(200) | Any text |
| requestType | string | CR, TDLR, Internal Inquiry, External inquiry, etc. |
| workType | string | Ambulatory Surgical Center, Blood products, Category 3 Codes, Clinical Lab, etc. |
| requestSource | string | CMS, Contractor, Internal |
| effectiveDate | date | YYYY-MM-DD |
| jurisdiction | string | JH, JL, JN, ALL |

### Optional Fields
| Field | Type | Max Length |
|-------|------|-----------|
| priority | string | High, Medium, Low |
| code | string | 5 |
| descriptor | string | 500 |
| issueSummary | string | 4000 |
| dueDate | date | YYYY-MM-DD |
| assignee | string | 100 |
| routingRationale | string | 2000 |

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Success |
| 201 | Created - New resource |
| 204 | No Content - DELETE success |
| 400 | Bad Request - Validation error |
| 404 | Not Found - Resource missing |
| 409 | Conflict - Row version mismatch |
| 500 | Server Error |

---

## Row Version (Optimistic Locking)

```javascript
// 1. Read to get current rowVersion
const case = await api.get("id");
console.log(case.rowVersion); // "AAAAAAAAB9E="

// 2. Use in update
await api.saveDraft("id", { priority: "High" }, case.rowVersion);

// 3. After update, get new rowVersion
const updated = await api.get("id");
console.log(updated.rowVersion); // "AAAAAAAACDE="
```

**Important:** Always use the latest rowVersion. If you get a 409 error, refresh the case and retry.

---

## Error Handling

```javascript
try {
  await api.create({ title: "..." });
} catch (error) {
  if (error.message.includes("400")) {
    // Validation error - check fields
    console.error("Missing or invalid fields");
  } else if (error.message.includes("409")) {
    // Row version mismatch
    console.error("Case was updated elsewhere - refresh and retry");
  } else if (error.message.includes("404")) {
    // Not found
    console.error("Case no longer exists");
  } else {
    // Other error
    console.error("Unexpected error", error);
  }
}
```

---

## Complete Example

```javascript
// 1. Initialize
import { createCaseApiDev } from './src/case-api-dev.mjs';
const api = createCaseApiDev({ baseUrl: "https://localhost:7205" });

// 2. Create
const created = await api.create({
  title: "My Test Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "Internal",
  effectiveDate: "2024-02-01",
  jurisdiction: "JH"
});
console.log("Created:", created.id);

// 3. Read
const read = await api.get(created.id);
console.log("Read:", read.title);

// 4. Update
const updated = await api.update(created.id, { priority: "High" });
console.log("Updated priority:", updated.priority);

// 5. List
const all = await api.list();
console.log("Total cases:", all.length);

// 6. Delete
await api.delete(created.id);
console.log("Deleted");
```

---

## Testing Methods

### Method 1: Browser Console
```
1. Press F12
2. Go to Console tab
3. Copy and paste example above
4. Watch it execute
```

### Method 2: HTML Tester
```
1. Open dev-api-tester.html
2. Fill form fields
3. Click buttons
4. See results
```

### Method 3: React App
```
1. Modify new-case.js with API_INTEGRATION_EXAMPLE.js
2. Run app with ?dev parameter
3. Test in your forms
```

---

## Common Operations

### Batch Create
```javascript
const cases = await Promise.all([
  api.create({ title: "Case 1", ... }),
  api.create({ title: "Case 2", ... }),
  api.create({ title: "Case 3", ... })
]);
```

### Filter and Update
```javascript
const all = await api.list();
const highPriority = all.filter(c => c.priority === "High");
await Promise.all(
  highPriority.map(c => 
    api.saveDraft(c.id, { assignee: "John" }, c.rowVersion)
  )
);
```

### Create-Read-Delete Loop
```javascript
const created = await api.create({ title: "Test", ... });
const read = await api.get(created.id);
console.log("Verified:", read.id === created.id);
await api.delete(created.id);
```

---

## Troubleshooting

### "Could not reach the API"
✓ Check: https://localhost:7205/swagger is accessible
✓ Verify dev server is running
✓ Check CORS configuration

### "Missing fields" / 400 error
✓ Check: title, requestType, workType, requestSource, effectiveDate, jurisdiction
✓ Verify: field values match valid options
✓ Ensure: strings are not empty

### "Row version mismatch" / 409 error
✓ Read the case again
✓ Get the latest rowVersion
✓ Retry with new version

### "Not found" / 404 error
✓ Check case ID is correct
✓ Verify case hasn't been deleted
✓ Confirm case exists with api.list()

---

## API Endpoints

```
POST   /api/cases              → api.create()
GET    /api/cases              → api.list()
GET    /api/cases/{id}         → api.get(id)
PUT    /api/cases/{id}         → api.update(id, data)
POST   /api/cases/{id}/submit/draft     → api.submitDraft(id, data)
POST   /api/cases/{id}/submit/completed → api.submitCompleted(id, data)
DELETE /api/cases/{id}         → api.delete(id)
```

---

## Key Points

1. **Always save rowVersion** after reads/updates
2. **Use latest rowVersion** in subsequent operations
3. **Handle 409 errors** by refreshing and retrying
4. **Validate before creating** - check required fields
5. **Use drafts for iteration** - create, modify, then submit
6. **Test error cases** - try invalid data to understand validation
7. **Check CORS** - dev API must allow cross-origin

---

## Useful Snippets

### Get current case ID
```javascript
const urlParams = new URLSearchParams(window.location.search);
const caseId = urlParams.get('caseId');
const case = await api.get(caseId);
```

### Save for next operation
```javascript
let currentCase = null;

async function saveCaseRef() {
  currentCase = await api.get("id");
  localStorage.setItem('lastCaseId', currentCase.id);
  localStorage.setItem('lastRowVersion', currentCase.rowVersion);
}

async function useSavedCase() {
  const id = localStorage.getItem('lastCaseId');
  const version = localStorage.getItem('lastRowVersion');
  return { id, version };
}
```

### Full test cycle
```javascript
async function runTests() {
  try {
    console.log("Creating...");
    const c = await api.create({ title: "Test", ... });
    
    console.log("Reading...");
    const r = await api.get(c.id);
    
    console.log("Updating...");
    const u = await api.saveDraft(c.id, { priority: "High" }, r.rowVersion);
    
    console.log("Deleting...");
    await api.delete(c.id);
    
    console.log("✅ All tests passed!");
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  }
}
```

---

## Resources

| Resource | Link |
|----------|------|
| Quick Start | CRUD_QUICK_START.md |
| Full Guide | DEV_API_TESTING.md |
| Reference | API_REFERENCE.md |
| Architecture | ARCHITECTURE.md |
| All Files | FILE_INVENTORY.md |
| Swagger Docs | https://localhost:7205/swagger |

---

**Last Updated:** 2024
**Version:** 1.0
**Status:** Ready to use ✅

Print this card for quick reference while testing!
