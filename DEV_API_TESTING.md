# Local Dev API Testing Guide

## Setup

Your local API is running at: `https://localhost:7205/swagger/index.html`

### Files Created:

1. **`case-api-dev.mjs`** - Dev API client (no auth required)
2. **`case-api-dev-test.mjs`** - Test utility with CRUD examples

---

## Quick Start

### Method 1: Browser Console (Easiest)

1. Import the test module in your app's HTML:
```html
<script type="module">
  import { testApi } from './src/case-api-dev-test.mjs';
  window.testApi = testApi;
</script>
```

2. Open browser DevTools (F12) → Console

3. Run CRUD operations:
```javascript
// CREATE - Add a new case
await testApi.create({
  title: "My Test Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "Internal",
  effectiveDate: "2024-01-01",
  jurisdiction: "JH"
});

// READ - Get case by ID
await testApi.read("case-id-here");

// LIST - Get all cases
await testApi.list();

// UPDATE - Modify a case
await testApi.update("case-id", { priority: "High" }, "row-version");

// DELETE - Remove a case
await testApi.delete("case-id");

// Run full CRUD test
await testApi.fullTest();
```

---

## Method 2: Import in Your Code

Modify `new-case.js` to support testing:

```javascript
import { createCaseApiDev } from "../case-api-dev.mjs";

// Use dev API for testing (no auth)
function apiDev() {
  return createCaseApiDev({ baseUrl: "https://localhost:7205" });
}

// Keep original production API
function api() {
  return createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getAccessToken });
}

// Use based on environment
const USE_DEV_API = new URLSearchParams(window.location.search).has('dev');
const caseApi = USE_DEV_API ? apiDev() : api();
```

Then access the app with: `?dev` parameter
```
http://localhost:3000/?dev
```

---

## CRUD Operations

### CREATE
```javascript
// Create case
const result = await api.create({
  title: "My Test Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "Internal",
  effectiveDate: "2024-01-15",
  jurisdiction: "JH"
});
// Returns: { id: "...", title: "...", ... }
```

### READ
```javascript
// Get single case
const caseData = await api.get("case-id-123");

// List all cases
const allCases = await api.list();
```

### UPDATE
```javascript
// Update a case
const updated = await api.update("case-id-123", { 
  priority: "High",
  issueSummary: "Updated summary"
});
```

### SUBMIT
```javascript
// Submit as draft
const draftSubmission = await api.submitDraft("case-id-123", {
  title: "Case Title",
  code: "12345",
  // ... other fields
});

// Submit as completed
const completedSubmission = await api.submitCompleted("case-id-123", {
  title: "Case Title",
  code: "12345",
  // ... all required fields
});
```

### DELETE
```javascript
// Delete a case
await api.delete("case-id-123");
```

---

## API Endpoints (From Swagger)

Your API supports these endpoints:

```
GET    /api/cases              - List all cases
POST   /api/cases              - Create case
GET    /api/cases/{id}         - Get case by ID
PUT    /api/cases/{id}         - Update case
POST   /api/cases/{id}/submit/draft     - Submit case as draft
POST   /api/cases/{id}/submit/completed - Submit case as completed
DELETE /api/cases/{id}         - Delete case

GET    /api/attachments        - List attachments
POST   /api/attachments        - Upload attachment
DELETE /api/attachments/{id}   - Delete attachment
```

---

## Testing Checklist

- [ ] Dev API running at https://localhost:7205
- [ ] SSL certificate trusted (self-signed OK)
- [ ] CORS enabled on dev API
- [ ] createDraft + get (verify draft created)
- [ ] Update draft + get (verify updated)
- [ ] Create submitted case
- [ ] Delete case
- [ ] List all cases
- [ ] Upload attachment
- [ ] Run fullTest() demo

---

## Troubleshooting

### "Could not reach the API"
- Check if dev server is running: https://localhost:7205
- Check CORS headers in Swagger
- Check SSL certificate validity

### "API request failed (401)"
- Remove any auth headers - dev API doesn't need them
- Use `createCaseApiDev` instead of `createCaseApi`

### "Invalid response"
- Verify API returns valid JSON
- Check API error response format matches expectations

### Row Version Errors
- Get the `rowVersion` from previous read/update
- Include it in subsequent update/delete operations
- It's used for optimistic concurrency control

---

## Next Steps

1. Start your .NET API server
2. Test with `testApi.fullTest()` in browser console
3. Modify your form submission to use `devApi` when `USE_DEV_API` is true
4. Iterate your backend API based on test results

