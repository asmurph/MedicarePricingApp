# CRUD Testing Setup - Summary

## 📁 Files Created

Your new files for dev API testing:

1. **[case-api-dev.mjs](./src/case-api-dev.mjs)** - Dev API client (no auth)
   - Drop-in replacement for `createCaseApi` with no authentication
   - Full CRUD operations: create, read, update, delete, list

2. **[case-api-dev-test.mjs](./src/case-api-dev-test.mjs)** - Test utilities
   - Import and use `testApi` in browser console
   - Methods: `create()`, `read()`, `list()`, `update()`, `delete()`, `fullTest()`
   - Ready to call directly from DevTools

3. **[dev-api-tester.html](./dev-api-tester.html)** - Standalone UI tester
   - No dependencies - just open in browser
   - Interactive forms for all CRUD operations
   - Real-time logging and operation tracking
   - Full test suite runner

4. **[DEV_API_TESTING.md](./DEV_API_TESTING.md)** - Comprehensive guide
   - Setup instructions
   - API endpoint reference
   - Quick start examples
   - Troubleshooting tips

5. **[API_INTEGRATION_EXAMPLE.js](./API_INTEGRATION_EXAMPLE.js)** - Code example
   - Shows how to modify your existing code
   - Demonstrates dev mode detection
   - Includes toggle functions

---

## 🚀 Quick Start (3 Steps)

### Option 1: Browser Console (Fastest)
```javascript
// 1. Open browser DevTools (F12)
// 2. Go to Console tab
// 3. Run:

import { createCaseApiDev } from './src/case-api-dev.mjs';
const api = createCaseApiDev({ baseUrl: "https://localhost:7205" });

// CREATE
const myCase = await api.create({
  title: "Test Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "Internal",
  effectiveDate: "2024-01-01",
  jurisdiction: "JH"
});

// READ
const retrieved = await api.get(myCase.id);

// UPDATE
const updated = await api.update(myCase.id, { priority: "High" });

// DELETE
await api.delete(myCase.id);
```

### Option 2: Standalone HTML Tester (Easiest UI)
```bash
# Open in browser:
file:///C:/Repos/React/MedicarePricing/dev-api-tester.html
```
- Fill in form fields
- Click buttons for CRUD operations
- See results in real-time

### Option 3: Import in Your React App
Modify `src/pages/new-case.js`:
```javascript
import { createCaseApiDev } from "../case-api-dev.mjs";

function api() {
  if (new URLSearchParams(window.location.search).has('dev')) {
    return createCaseApiDev({ baseUrl: "https://localhost:7205" });
  }
  return createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getAccessToken });
}
```

Then access with: `http://localhost:3000/?dev`

---

## ✅ CRUD Operations Cheat Sheet

### CREATE (POST)
```javascript
// Create case
await api.create({ title: "...", requestType: "...", ... });
```

### READ (GET)
```javascript
// Get single case
await api.get("case-id-123");

// List all cases
await api.list();
```

### UPDATE (PUT)
```javascript
// Update case
await api.update("case-id", { priority: "High" });
```

### SUBMIT (POST)
```javascript
// Submit as draft
await api.submitDraft("case-id", { ...data });

// Submit as completed
await api.submitCompleted("case-id", { ...data });
```

### DELETE (DELETE)
```javascript
// Delete case
await api.delete("case-id-123");
```

---

## 🔗 API Endpoints

Your dev API endpoints (from Swagger at `https://localhost:7205/swagger/index.html`):

```
POST   /api/cases                    → createCaseApiDev.create()
GET    /api/cases                    → createCaseApiDev.list()
GET    /api/cases/{id}               → createCaseApiDev.get(id)
PUT    /api/cases/{id}               → createCaseApiDev.update(id, data)
POST   /api/cases/{id}/submit/draft     → createCaseApiDev.submitDraft(id, data)
POST   /api/cases/{id}/submit/completed → createCaseApiDev.submitCompleted(id, data)
DELETE /api/cases/{id}               → createCaseApiDev.delete(id)
```

---

## 🔧 Integration Steps

### Step 1: Set up your .NET API
Make sure your API is running:
```
https://localhost:7205
```

### Step 2: Choose your testing method
- **Console**: Import and test directly
- **HTML Tester**: Open `dev-api-tester.html`
- **React App**: Modify `new-case.js` and use `?dev` parameter

### Step 3: Run CRUD tests
Test each operation and verify responses in your API

### Step 4: Iterate
- Fix API issues found during testing
- Update your frontend to match API response format
- Verify field mappings and validation

---

## 🧪 Test Scenarios

### Basic CRUD Flow
1. Create a case with minimal fields
2. Read it back (verify ID auto-generated)
3. Update priority field
4. List all cases (verify it's in the list)
5. Delete it
6. Verify it's gone

### Draft vs Completed Submission
1. Create a case
2. Submit as draft (can be edited later)
3. Submit as completed (final submission)

### Field Validation
1. Try creating without required fields
2. Try invalid dates
3. Try oversized strings (max length 200 for title)
4. Check API error messages

---

## 📝 Notes

- **No Authentication**: Dev API doesn't require tokens
- **Self-Signed Certs**: Browser should allow localhost HTTPS
- **CORS**: Ensure your API allows cross-origin requests
- **Status Codes**: 
  - 200/201: Success
  - 204: No content (success for DELETE)
  - 400: Validation error
  - 404: Not found

---

## 🐛 Troubleshooting

### "Could not reach API"
- Verify dev server is running: `https://localhost:7205`
- Check CORS headers enabled
- Try Swagger directly: `https://localhost:7205/swagger/index.html`

### Certificate errors
- Self-signed certs OK for localhost
- Browser should auto-trust
- Use `https://` not `http://`

### Auth errors (401, 403)
- You're using the wrong API client
- Use `createCaseApiDev` not `createCaseApi`
- Dev API has no auth

### "Row version mismatch"
- This error should not occur with the dev API
- If encountered, check the API error response

---

## 📚 More Help

- **Swagger Documentation**: https://localhost:7205/swagger/index.html
- **Testing Guide**: [DEV_API_TESTING.md](./DEV_API_TESTING.md)
- **Code Example**: [API_INTEGRATION_EXAMPLE.js](./API_INTEGRATION_EXAMPLE.js)
- **Standalone Tester**: [dev-api-tester.html](./dev-api-tester.html)

---

**Ready to test!** Pick your method above and start with Option 1 (Console) if you just want quick results.
