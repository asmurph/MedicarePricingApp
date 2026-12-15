# Dev API Reference

## Overview

The dev API client (`createCaseApiDev`) provides full CRUD operations against your local .NET API without authentication.

**Base URL**: `https://localhost:7205`

---

## Initialization

```javascript
import { createCaseApiDev } from './src/case-api-dev.mjs';

const api = createCaseApiDev({ 
  baseUrl: "https://localhost:7205",
  fetchImpl: fetch  // optional, defaults to fetch
});
```

---

## Methods

### CREATE Operation

#### `create(data)`
Create a new case.

**Endpoint:** `POST /api/cases`

```javascript
const caseData = {
  title: "New Case Title",
  requestType: "CR",
  workType: "Clinical Lab",
  priority: "Medium",
  requestSource: "CMS",
  dateReceived: "2024-01-01",
  code: "12345",
  descriptor: "Code descriptor",
  effectiveDate: "2024-01-15",
  jurisdiction: "JH",
  issueSummary: "Brief issue summary"
};

const result = await api.create(caseData);
// Returns: { id: "...", title: "...", ... }
```

**Required fields:**
- `title` - Case title (max 200 chars)
- `requestType` - CR, TDLR, Internal Inquiry, External inquiry, Reconsideration Request, Senior Leadership Request, etc.
- `workType` - Ambulatory Surgical Center, Blood products, Category 3 Codes, Clinical Lab, etc.
- `requestSource` - CMS, Contractor, Internal
- `effectiveDate` - Date string (YYYY-MM-DD)
- `jurisdiction` - JH, JL, JN, ALL

---

### READ Operations

#### `get(id)`
Retrieve a single case by ID.

**Endpoint:** `GET /api/cases/{id}`

```javascript
const caseData = await api.get("case-id-123");
// Returns: {
//   id: "case-id-123",
//   title: "Case Title",
//   requestType: "CR",
//   priority: "High",
//   createdAt: "2024-01-15T10:30:00Z",
//   updatedAt: "2024-01-15T10:35:00Z",
//   ... other fields ...
// }
```

**Parameters:**
- `id` (string) - Case ID to retrieve

**Returns:** Case object with all fields

---

#### `list()`
Retrieve all cases.

**Endpoint:** `GET /api/cases`

```javascript
const allCases = await api.list();
// Returns: [
//   { id: "case-1", title: "...", ... },
//   { id: "case-2", title: "...", ... },
//   ...
// ]
```

**Returns:** Array of case objects

---

### UPDATE Operation

#### `update(id, data)`
Update an existing case.

**Endpoint:** `PUT /api/cases/{id}`

```javascript
const updated = await api.update(
  "case-id-123",
  {
    title: "Updated Title",
    priority: "High",
    issueSummary: "Updated summary"
  }
);
// Returns: { id: "...", title: "Updated Title", ... }
```

**Parameters:**
- `id` (string) - Case ID to update
- `data` (object) - Fields to update (can be partial)

**Partial Update:**
You only need to provide fields you're changing:
```javascript
await api.update(id, { priority: "High" });
```

---

### SUBMIT Operations

#### `submitDraft(id, data)`
Submit a case as draft (work in progress).

**Endpoint:** `POST /api/cases/{id}/submit/draft`

```javascript
const draft = await api.submitDraft(
  "case-id-123",
  {
    title: "Case Title",
    requestType: "CR",
    // ... other fields ...
  }
);
// Returns: { id: "...", status: "Draft", ... }
```

**Parameters:**
- `id` (string) - Case ID to submit
- `data` (object) - Case data for draft submission

---

#### `submitCompleted(id, data)`
Submit a case as completed (final submission).

**Endpoint:** `POST /api/cases/{id}/submit/completed`

```javascript
const submitted = await api.submitCompleted(
  "case-id-123",
  {
    title: "Case Title",
    code: "12345",
    requestType: "CR",
    // ... all required fields ...
  }
);
// Returns: { id: "...", status: "Completed", ... }
```

**Parameters:**
- `id` (string) - Case ID to submit
- `data` (object) - Case data for completed submission (should be complete)

---

### DELETE Operation

#### `delete(id)`
Delete a case.

**Endpoint:** `DELETE /api/cases/{id}`

```javascript
await api.delete("case-id-123");
// Returns: null
```

**Parameters:**
- `id` (string) - Case ID to delete

**Note:** No confirmation is sent back; check by trying to read the case afterward.

---

### Attachment Operations

#### `uploadAttachment(file, ownerId)`
Upload a file attachment to a case.

```javascript
const fileInput = document.querySelector('input[type="file"]');
const file = fileInput.files[0];

const attachment = await api.uploadAttachment(file, "case-id-123");
// Returns: { id: "...", fileName: "...", size: "...", ... }
```

**Parameters:**
- `file` (File) - HTML File object from input
- `ownerId` (string) - Case ID that owns this attachment

---

#### `deleteAttachment(id)`
Delete an attachment.

```javascript
await api.deleteAttachment("attachment-id-456");
// Returns: null
```

**Parameters:**
- `id` (string) - Attachment ID to delete

---

## Common Workflows

### Complete Create-Update-Delete Cycle

```javascript
// 1. Create a case
const created = await api.create({
  title: "New Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "Internal",
  effectiveDate: "2024-02-01",
  jurisdiction: "JH"
});
console.log("Created case:", created.id);

// 2. Read it back
const retrieved = await api.get(created.id);
console.log("Retrieved:", retrieved.title);

// 3. Update the case
const updated = await api.update(
  created.id,
  { priority: "High" }
);
console.log("Updated priority to:", updated.priority);

// 4. Submit as draft
const draftSubmit = await api.submitDraft(
  created.id,
  { 
    ...retrieved,
    priority: "High"
  }
);
console.log("Submitted as draft:", created.id);

// 5. Submit as completed
const completed = await api.submitCompleted(
  created.id,
  { 
    ...draftSubmit,
    code: "12345"
  }
);
console.log("Submitted as completed:", created.id);

// 6. Delete it
await api.delete(created.id);
console.log("Deleted case:", created.id);
```

---

### Batch Operations

```javascript
// Create multiple cases
const cases = await Promise.all([
  api.create({ title: "Case 1", ... }),
  api.create({ title: "Case 2", ... }),
  api.create({ title: "Case 3", ... })
]);

// Get all and filter
const allCases = await api.list();
const highPriority = allCases.filter(c => c.priority === "High");

// Update multiple
await Promise.all(
  highPriority.map(c => 
    api.update(c.id, { priority: "Critical" })
  )
);
```

---

### Error Handling

```javascript
try {
  const result = await api.create({ title: "..." });
} catch (error) {
  if (error.message.includes("400")) {
    console.error("Validation error:", error.message);
  } else if (error.message.includes("404")) {
    console.error("Case not found");
  } else {
    console.error("Unknown error:", error.message);
  }
}
```

---

## Response Format

All successful responses return a case object:

```javascript
{
  id: "case-unique-id",
  title: "Case Title",
  requestType: "CR",
  workType: "Clinical Lab",
  priority: null | "High" | "Medium" | "Low",
  requestSource: "CMS",
  dateReceived: "2024-01-01" | null,
  code: "12345" | null,
  codeMode: "assigned" | "pending",
  descriptor: "...",
  parenthetical: "...",
  manufacturer: "...",
  product: "...",
  siteOfService: "Facility" | "Nonfacility" | "Both" | null,
  effectiveDate: "2024-01-15",
  jurisdiction: "JH",
  dueDate: "2024-02-15" | null,
  assignee: "...",
  urgent: false,
  clinicalJudgment: false,
  novelTechnology: false,
  methodologyChanges: false,
  routingRationale: "...",
  notifyTeams: false,
  lockRouting: false,
  issueSummary: "...",
  comparatorCodes: "...",
  specialInstructions: "...",
  
  // System fields (read-only)
  caseNumber: "2024-001",
  submissionStatus: "Submitted" | "Draft",
  createdAt: "2024-01-15T10:30:00Z",
  updatedAt: "2024-01-15T10:35:00Z",
  createdBy: "user-id",
  updatedBy: "user-id"
}
```

---

## HTTP Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | OK | Success - request completed |
| 201 | Created | Success - resource created |
| 204 | No Content | Success - DELETE or empty response |
| 400 | Bad Request | Validation error - check fields |
| 404 | Not Found | Case/resource doesn't exist |
| 409 | Conflict | Row version mismatch - refresh and retry |
| 500 | Server Error | API error - check server logs |

---

## Field Constraints

| Field | Type | Required | Max Length | Valid Values |
|-------|------|----------|-----------|--------------|
| title | string | Yes | 200 | Any |
| requestType | string | Yes | - | CR, TDLR, Internal Inquiry, External inquiry, Reconsideration Request, Senior Leadership Request, CMS Request, DOJ, OIG, UPIC, FOIA |
| workType | string | Yes | - | Ambulatory Surgical Center, Blood products, Category 3 Codes, Clinical Lab, Critical Access Hospital, Drugs/biologicals, Indicator 1, MPFS/RU, Portable X-ray, Radio Pharmaceuticals, TPNIES |
| requestSource | string | Yes | - | CMS, Contractor, Internal |
| effectiveDate | date | Yes | - | YYYY-MM-DD |
| jurisdiction | string | Yes | - | JH, JL, JN, ALL |
| priority | string | No | - | High, Medium, Low |
| code | string | No | 5 | Any |
| descriptor | string | No | 500 | Any |
| issueSummary | string | No | 4000 | Any |

---

## Tips & Best Practices

1. **Always store rowVersion** from responses - you'll need it for updates
2. **Handle row version conflicts** - catch 409 errors and retry with fresh data
3. **Validate before creating** - check required fields before API call
4. **Use drafts for iteration** - create as draft, test, then submit
5. **Log operations** - keep a log of what you're doing for debugging
6. **Test error cases** - try invalid data to understand API validation
7. **Check CORS** - dev API must allow cross-origin requests

---

## Example: Testing in Browser Console

```javascript
// 1. Import the module
import { createCaseApiDev } from 'https://localhost:3000/src/case-api-dev.mjs';
const api = createCaseApiDev({ baseUrl: 'https://localhost:7205' });

// 2. Create a case
const myCase = await api.create({
  title: 'Console Test',
  requestType: 'CR',
  workType: 'Clinical Lab',
  requestSource: 'Internal',
  effectiveDate: '2024-02-01',
  jurisdiction: 'JH'
});

// 3. Check it was created
console.log('Created:', myCase);

// 4. Read it back
const read = await api.get(myCase.id);
console.log('Read:', read.title);

// 5. Update it
const updated = await api.update(myCase.id, { priority: 'High' });
console.log('Updated priority:', updated.priority);

// 6. Submit as draft
const draft = await api.submitDraft(myCase.id, { ...updated });
console.log('Submitted as draft');

// 7. Submit as completed
const completed = await api.submitCompleted(myCase.id, { ...draft, code: '12345' });
console.log('Submitted as completed');

// 8. Delete it
await api.delete(myCase.id);
console.log('Deleted!');
```

---

## Troubleshooting

### "Could not reach the API"
- Verify dev API is running: https://localhost:7205/swagger
- Check CORS configuration
- Try direct URL in browser

### "Authorization required" / 401 / 403
- You're using `createCaseApi` instead of `createCaseApiDev`
- Dev API has no authentication

### "Row version mismatch" / 409
- This error should not occur with the dev API
- If encountered, check the API error response

### "Validation error" / 400
- Check all required fields are provided
- Verify field values match valid options
- Check field length constraints

---

For more help, check:
- API Swagger: https://localhost:7205/swagger/index.html
- Quick Start Guide: [CRUD_QUICK_START.md](./CRUD_QUICK_START.md)
- Testing Guide: [DEV_API_TESTING.md](./DEV_API_TESTING.md)
