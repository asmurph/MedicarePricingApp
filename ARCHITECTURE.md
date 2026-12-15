# CRUD Testing Architecture

## System Overview

```
Your Local Dev API
    ↓
    https://localhost:7205/api/cases
    ├── POST   /api/cases                        (Create)
    ├── GET    /api/cases                        (List all)
    ├── GET    /api/cases/{id}                   (Read one)
    ├── PUT    /api/cases/{id}                   (Update)
    ├── POST   /api/cases/{id}/submit/draft      (Submit as draft)
    ├── POST   /api/cases/{id}/submit/completed  (Submit completed)
    └── DELETE /api/cases/{id}                   (Delete)
         ↑
         │
    ┌────┴─────────────────────────────────────┬──────────────────────┐
    │                                           │                      │
    
    Option 1: Browser Console          Option 2: HTML Tester      Option 3: React App
    ══════════════════════════════════════════════════════════════════════════════════
    
    import { createCaseApiDev }         <html>                     src/pages/new-case.js
    const api = createCaseApiDev()      dev-api-tester.html        └─ Modify to use:
    
    await api.create(...)               ↓                             • createCaseApiDev
    await api.get(...)                  • Interactive forms           • case-api-dev.mjs
    await api.list(...)                 • Real-time logging
    await api.update(...)               • Full CRUD test suite        Access with:
    await api.submitDraft(...)                                        ?dev parameter
    await api.submitCompleted(...)
    await api.delete(...)
```

---

## Data Flow for Each CRUD Operation

### CREATE
```
React Form / HTML Form / Console Input
    ↓
    Case Data Object
    {
      title, requestType, workType,
      requestSource, effectiveDate,
      jurisdiction, ... (fields)
    }
    ↓
    api.create()
    ↓
    HTTP POST to /api/cases
    ↓
    .NET API
    ├─ Validate fields
    ├─ Generate ID
    ├─ Save to database
    └─ Return case object
    ↓
    Response: { id: "...", title: "...", ... }
    ↓
    Display result / Use ID for next operation
```

### READ
```
Case ID (from previous create or manual input)
    ↓
    api.get(id)
    ↓
    HTTP GET to /api/cases/{id}
    ↓
    .NET API
    ├─ Look up case
    ├─ Serialize to JSON
    └─ Return case object
    ↓
    Response: Full case object with all fields
    ↓
    Use for display or further operations
```

### UPDATE
```
Case ID + Updated Fields
    {
      caseId: "...",
      updatedData: { priority: "High", ... }
    }
    ↓
    api.update()
    ↓
    HTTP PUT to /api/cases/{id}
    ↓
    .NET API
    ├─ Validate new fields
    ├─ Update database
    └─ Return updated case
    ↓
    Response: { ...case }
    ↓
    Case is updated
```

### SUBMIT DRAFT
```
Case ID + Case Data
    ↓
    api.submitDraft()
    ↓
    HTTP POST to /api/cases/{id}/submit/draft
    ↓
    .NET API
    ├─ Mark case as draft
    ├─ Save data
    └─ Return updated case
    ↓
    Response: { ...case, status: "Draft" }
    ↓
    Case is submitted as draft
```

### SUBMIT COMPLETED
```
Case ID + Case Data
    ↓
    api.submitCompleted()
    ↓
    HTTP POST to /api/cases/{id}/submit/completed
    ↓
    .NET API
    ├─ Mark case as completed
    ├─ Save data
    └─ Return updated case
    ↓
    Response: { ...case, status: "Completed" }
    ↓
    Case is submitted as completed
```

### DELETE
```
Case ID
    ↓
    api.delete(id)
    ↓
    HTTP DELETE to /api/cases/{id}
    ↓
    .NET API
    ├─ Find case
    ├─ Delete from database
    └─ Return 204 No Content
    ↓
    Response: null (or 204 status)
    ↓
    Case is gone
```

---

## File Dependencies

```
Your React App
    └─ src/pages/new-case.js  (modify with example from API_INTEGRATION_EXAMPLE.js)
         ├─ imports: src/case-api.mjs (production)
         └─ imports: src/case-api-dev.mjs (dev - ADD THIS)
              └─ No external dependencies
              
dev-api-tester.html (standalone)
    ├─ imports: src/case-api-dev.mjs
    └─ Works immediately in browser

Browser Console
    └─ import { createCaseApiDev } from './src/case-api-dev.mjs'
         └─ Works in any project with this file
```

---

## Class Diagram

```
┌─────────────────────────────────────────┐
│      createCaseApiDev(options)          │
│  (Function that returns API object)     │
└──────────────────┬──────────────────────┘
                   │
                   ↓
         ┌─────────────────────┐
         │   api object        │
         ├─────────────────────┤
         │ Methods:            │
         ├─────────────────────┤
         │ + create(data)      │
         │ + get(id)           │
         │ + list()            │
         │ + update(id, data)  │
         │ + submitDraft(...)  │
         │ + submitCompleted..│
         │ + delete(id)        │
         │ + uploadFile(...)   │
         │ + deleteFile(...)   │
         └─────────────────────┘
              ↓
         HTTP Requests
         (using fetch)
              ↓
         Your .NET API
         (localhost:7205)
```

---

## Request/Response Cycle

```
┌─────────────────────────────────────────┐
│  1. Client Code                         │
│     const result = await api.create({   │
│       title: "Test Case",               │
│       ...                               │
│     })                                  │
└──────────────┬──────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│  2. API Client (case-api-dev.mjs)       │
│     • Package data as JSON              │
│     • Set headers (no auth needed!)     │
│     • Make HTTP request                 │
└──────────────┬──────────────────────────┘
               │
               ↓
        ┌──────────────┐
        │  HTTP POST   │
        │ to localhost:│
        │ 7205/api/... │
        └──────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│  3. .NET API Server                     │
│     • Parse request                     │
│     • Validate data                     │
│     • Run business logic                │
│     • Access database                   │
│     • Generate ID                       │
│     • Create response                   │
└──────────────┬──────────────────────────┘
               │
               ↓
        ┌──────────────┐
        │ JSON         │
        │ Response     │
        │ 200 OK       │
        └──────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│  4. API Client (processing response)    │
│     • Parse JSON                        │
│     • Check status code                 │
│     • Handle errors                     │
│     • Return result                     │
└──────────────┬──────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│  5. Client Code (receives result)       │
│     const result = {                    │
│       id: "case-123",                   │
│       title: "Test Case",               │
│       rowVersion: "AAAAAA...",          │
│       ...                               │
│     }                                   │
└─────────────────────────────────────────┘
```

---

## State Flow in Testing

```
START
  ↓
┌─────────────────────────┐
│ Import createCaseApiDev │
│ Initialize api object   │
└──────────┬──────────────┘
           ↓
┌─────────────────────────┐
│ CREATE new case         │ ← api.create()
│ Receive: id, data       │
└──────────┬──────────────┘
           ↓
┌─────────────────────────┐
│ READ case by id         │ ← api.get(id)
│ Verify data received    │
└──────────┬──────────────┘
           ↓
┌─────────────────────────┐
│ UPDATE case             │ ← api.update(id, data)
│ Change fields           │
│ Receive: updated case   │
└──────────┬──────────────┘
           ↓
┌─────────────────────────┐
│ SUBMIT as Draft         │ ← api.submitDraft(id, data)
│ Case marked as draft    │
└──────────┬──────────────┘
           ↓
┌─────────────────────────┐
│ SUBMIT as Completed     │ ← api.submitCompleted(id, data)
│ Case marked as complete │
└──────────┬──────────────┘
           ↓
┌─────────────────────────┐
│ DELETE case             │ ← api.delete(id)
│ Verify: 204 response    │
└──────────┬──────────────┘
           ↓
         END
```

---

## Error Handling Flow

```
Make API Request
        ↓
        ↓── Status 200/201? ──→ Parse JSON ──→ Return result
        │
        ├── Status 204? ──→ Return null
        │
        ├── Status 400? ──→ Validation error ──→ Throw with details
        │                  (Missing required fields, invalid values)
        │
        ├── Status 404? ──→ Not found ──→ Throw error
        │
        ├── Status 409? ──→ Conflict ──→ Throw error
        │                  (Row version mismatch)
        │
        ├── Network error? ──→ Connection failed ──→ Throw error
        │
        └── Other error? ──→ Server error ──→ Throw error
```

---

## Testing Strategies

### Sequential Testing
```
1. Create case → Get ID
2. Read case → Verify data
3. Update case → Verify changes
4. Delete case → Verify gone
```

### Parallel Testing
```
1. Create multiple cases simultaneously
2. Read all cases
3. Update different fields in parallel
4. Delete all test cases
```

### Error Testing
```
1. Create with missing fields → Expect 400
2. Update with wrong rowVersion → Expect 409
3. Read non-existent ID → Expect 404
4. Send invalid data → Expect 400
```

---

## Integration Points

### In Your React App

```javascript
// Before (Production)
import { createCaseApi } from '../case-api.mjs';
function api() {
  return createCaseApi({ 
    baseUrl: PRICING_CONFIG.apiBaseUrl, 
    getToken: getAccessToken 
  });
}

// After (Dev + Production)
import { createCaseApi } from '../case-api.mjs';
import { createCaseApiDev } from '../case-api-dev.mjs';

function api() {
  if (new URLSearchParams(window.location.search).has('dev')) {
    return createCaseApiDev({ baseUrl: "https://localhost:7205" });
  }
  return createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getAccessToken });
}

// Usage in components (unchanged)
const result = await api().create(formData);
const cases = await api().list();
```

### In Event Handlers

```javascript
// Save button click
async function onSaveDraft() {
  try {
    const result = await api().saveDraft(
      caseId,
      { ...formData },
      rowVersion
    );
    setRowVersion(result.rowVersion);
    showSuccess("Draft saved!");
  } catch (error) {
    showError(error.message);
  }
}
```

---

## Summary

```
You have three complete CRUD testing solutions:

┌────────────────────────┐
│ 1. Browser Console     │  2 min setup
│    (Fastest)           │  Direct API access
└────────────────────────┘

┌────────────────────────┐
│ 2. HTML Tester         │  1 min setup
│    (Easiest UI)        │  Visual interface
└────────────────────────┘

┌────────────────────────┐
│ 3. React Integration   │  10 min setup
│    (Full App)          │  Production-ready
└────────────────────────┘

All three:
✓ Use same API client (createCaseApiDev)
✓ Connect to localhost:7205
✓ Support full CRUD
✓ No authentication required
✓ Fully documented
```

Ready to test! Pick your path and start testing. 🚀
