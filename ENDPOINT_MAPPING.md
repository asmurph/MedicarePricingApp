# Swagger Endpoint → API Method Mapping

This document shows the **exact mapping** between your .NET API's Swagger endpoints and the JavaScript API methods.

---

## 7 Swagger Endpoints

Your API exposes these 7 endpoints (from Swagger at `https://localhost:7205/swagger/index.html`):

### 1. Create Case
```
Swagger  POST /api/cases
Method   api.create(data)
Request  {
  title: string (required),
  requestType: string (required),
  workType: string (required),
  requestSource: string (required),
  effectiveDate: string (required, YYYY-MM-DD),
  jurisdiction: string (required),
  code?: string,
  priority?: "High" | "Medium" | "Low",
  ... other optional fields
}
Response {
  id: string,
  title: string,
  requestType: string,
  ... (all case fields)
}
```

### 2. List Cases
```
Swagger  GET /api/cases
Method   api.list()
Request  (none)
Response [
  {
    id: string,
    title: string,
    ... (all case fields)
  },
  ...
]
```

### 3. Get Single Case
```
Swagger  GET /api/cases/{id}
Method   api.get(id)
Request  id: string (URL parameter)
Response {
  id: string,
  title: string,
  ... (all case fields)
}
```

### 4. Update Case
```
Swagger  PUT /api/cases/{id}
Method   api.update(id, data)
Request  id: string (URL parameter)
         data: {
           priority?: string,
           issueSummary?: string,
           ... (any fields to update)
         }
Response {
  id: string,
  title: string,
  ... (all case fields including updates)
}
```

### 5. Submit as Draft
```
Swagger  POST /api/cases/{id}/submit/draft
Method   api.submitDraft(id, data)
Request  id: string (URL parameter)
         data: {
           title: string,
           code?: string,
           requestType: string,
           ... (fields for draft submission)
         }
Response {
  id: string,
  title: string,
  status: "Draft",
  ... (all case fields)
}
```

### 6. Submit as Completed
```
Swagger  POST /api/cases/{id}/submit/completed
Method   api.submitCompleted(id, data)
Request  id: string (URL parameter)
         data: {
           title: string,
           code: string (required for completed),
           requestType: string,
           ... (all required fields for final submission)
         }
Response {
  id: string,
  title: string,
  status: "Completed",
  ... (all case fields)
}
```

### 7. Delete Case
```
Swagger  DELETE /api/cases/{id}
Method   api.delete(id)
Request  id: string (URL parameter)
Response (204 No Content / null)
```

---

## Usage Examples

### Complete CRUD Flow
```javascript
import { createCaseApiDev } from './src/case-api-dev.mjs';
const api = createCaseApiDev({ baseUrl: "https://localhost:7205" });

// 1. CREATE - POST /api/cases
const created = await api.create({
  title: "My Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "CMS",
  effectiveDate: "2024-01-15",
  jurisdiction: "JH"
});
console.log("Created case:", created.id);

// 2. READ - GET /api/cases/{id}
const read = await api.get(created.id);
console.log("Read case:", read.title);

// 3. LIST - GET /api/cases
const all = await api.list();
console.log("Total cases:", all.length);

// 4. UPDATE - PUT /api/cases/{id}
const updated = await api.update(created.id, { 
  priority: "High",
  issueSummary: "Updated summary" 
});
console.log("Updated priority:", updated.priority);

// 5. SUBMIT DRAFT - POST /api/cases/{id}/submit/draft
const draft = await api.submitDraft(created.id, {
  title: "My Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "CMS",
  effectiveDate: "2024-01-15",
  jurisdiction: "JH",
  priority: "High"
});
console.log("Submitted as draft");

// 6. SUBMIT COMPLETED - POST /api/cases/{id}/submit/completed
const completed = await api.submitCompleted(created.id, {
  title: "My Case",
  code: "12345",  // Required for completed
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "CMS",
  effectiveDate: "2024-01-15",
  jurisdiction: "JH",
  priority: "High"
});
console.log("Submitted as completed");

// 7. DELETE - DELETE /api/cases/{id}
await api.delete(created.id);
console.log("Case deleted");
```

---

## HTTP Methods

| Endpoint | HTTP Method | Purpose |
|----------|-------------|---------|
| /api/cases | POST | Create new case |
| /api/cases | GET | List all cases |
| /api/cases/{id} | GET | Retrieve single case |
| /api/cases/{id} | PUT | Update case |
| /api/cases/{id}/submit/draft | POST | Submit as draft |
| /api/cases/{id}/submit/completed | POST | Submit as completed |
| /api/cases/{id} | DELETE | Delete case |

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Success (GET, PUT) |
| 201 | Created - Resource created (POST create) |
| 204 | No Content - Success with no response body (DELETE) |
| 400 | Bad Request - Validation error |
| 404 | Not Found - Case/resource doesn't exist |
| 500 | Server Error - API error |

---

## Request/Response Flow

```
Client Code
  ↓
api.create({ title: "...", ... })
  ↓
case-api-dev.mjs (builds request)
  ↓
fetch("https://localhost:7205/api/cases", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "...", ... })
})
  ↓
Your .NET API
  ├─ Validates request
  ├─ Processes business logic
  ├─ Saves to database
  └─ Returns JSON response
  ↓
Response: { id: "...", title: "...", ... }
  ↓
Client receives result
```

---

## Attachment Endpoints

Your API also supports attachments (not shown in diagram):

```
Swagger  POST   /api/attachments         → api.uploadAttachment(file, caseId)
Swagger  DELETE /api/attachments/{id}    → api.deleteAttachment(id)
```

---

## Key Differences from Original Design

1. **No rowVersion** - Your API handles concurrency differently
2. **Separate submit endpoints** - Two distinct endpoints for draft vs completed
3. **Merged create** - Only one `create()` method (no separate `createDraft()`)
4. **Simpler update** - `update()` takes just ID and data, no version tracking
5. **Clearer workflow** - Create → Update → Submit flow is explicit

---

## Testing Each Endpoint

### Endpoint 1: POST /api/cases
```javascript
await api.create({
  title: "Test Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "CMS",
  effectiveDate: "2024-01-15",
  jurisdiction: "JH"
});
```
Expected: Returns case object with generated ID

### Endpoint 2: GET /api/cases
```javascript
await api.list();
```
Expected: Returns array of case objects

### Endpoint 3: GET /api/cases/{id}
```javascript
await api.get("case-id-123");
```
Expected: Returns single case object

### Endpoint 4: PUT /api/cases/{id}
```javascript
await api.update("case-id-123", { priority: "High" });
```
Expected: Returns updated case object

### Endpoint 5: POST /api/cases/{id}/submit/draft
```javascript
await api.submitDraft("case-id-123", { title: "...", code: "..." });
```
Expected: Returns case with status marked as draft

### Endpoint 6: POST /api/cases/{id}/submit/completed
```javascript
await api.submitCompleted("case-id-123", { title: "...", code: "..." });
```
Expected: Returns case with status marked as completed

### Endpoint 7: DELETE /api/cases/{id}
```javascript
await api.delete("case-id-123");
```
Expected: Returns null, case is deleted

---

## Troubleshooting

### "Could not reach the API"
- Verify: https://localhost:7205/swagger/index.html loads in browser
- Check: .NET API is running
- Fix: Ensure CORS allows requests from your app

### "Validation error" (400)
- Check: All required fields are provided
- Verify: Field values match valid options
- See: API_REFERENCE.md for field constraints

### "Not found" (404)
- Check: Case ID is correct
- Verify: Case hasn't been deleted
- Ensure: Case exists before trying to update/delete

### "API error" (500)
- Check: .NET API server logs
- Verify: Request is valid
- Try: Same request via Swagger UI to compare

---

## URL Construction

All URLs use this pattern:

```
Base URL: https://localhost:7205
Full URL: {base}{endpoint}

Examples:
- GET  https://localhost:7205/api/cases
- POST https://localhost:7205/api/cases
- GET  https://localhost:7205/api/cases/case-123
- PUT  https://localhost:7205/api/cases/case-123
- POST https://localhost:7205/api/cases/case-123/submit/draft
- POST https://localhost:7205/api/cases/case-123/submit/completed
- DELETE https://localhost:7205/api/cases/case-123
```

URL parameters are encoded via `encodeURIComponent()` for safety.

---

## Next Steps

1. ✅ Understand this mapping
2. ✅ Run test: `await testApi.fullTest()`
3. ✅ Update your React app to use `api.submitDraft()` and `api.submitCompleted()`
4. ✅ Test all 7 endpoints with real data
5. ✅ Deploy when confident

---

**Version:** 1.0  
**Updated:** 2024  
**Status:** ✅ Synced with Swagger endpoints
