# Quick Start - After API Update

Your API has been updated to match the actual **7 Swagger endpoints**. Here's the new quick start.

---

## 🚀 Test in 30 Seconds

Open browser DevTools (F12) → Console, paste:

```javascript
import { testApi } from './src/case-api-dev-test.mjs'
await testApi.fullTest()
```

You should see:
```
✅ Full CRUD test completed successfully!
```

---

## 📌 New API Methods

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `api.create(data)` | POST /api/cases | Create case |
| `api.get(id)` | GET /api/cases/{id} | Get single case |
| `api.list()` | GET /api/cases | List all cases |
| `api.update(id, data)` | PUT /api/cases/{id} | Update case |
| `api.submitDraft(id, data)` | POST /api/cases/{id}/submit/draft | Submit as draft |
| `api.submitCompleted(id, data)` | POST /api/cases/{id}/submit/completed | Submit as completed |
| `api.delete(id)` | DELETE /api/cases/{id} | Delete case |

---

## ✨ What Changed From Before

### SUBMIT - Most Important Change
```javascript
// BEFORE (using rowVersion)
await api.saveDraft(id, data, rowVersion);
await api.submit(id, data, rowVersion);

// AFTER (new endpoints)
await api.submitDraft(id, data);           // Work in progress
await api.submitCompleted(id, data);       // Final submission
```

### CREATE - Simplified
```javascript
// BEFORE: Two separate methods
await api.create(data);        // Submitted
await api.createDraft(data);   // Draft

// AFTER: One method
await api.create(data);        // Create (can submit later)
```

### UPDATE - No Version Tracking
```javascript
// BEFORE: Track rowVersion
const read = await api.get(id);
await api.update(id, data, read.rowVersion);

// AFTER: Simple update
await api.update(id, data);
```

---

## 🔄 Typical Workflow

```javascript
import { createCaseApiDev } from './src/case-api-dev.mjs';
const api = createCaseApiDev();

// 1. Create case
const myCase = await api.create({
  title: "My Case",
  requestType: "CR",
  workType: "Clinical Lab",
  requestSource: "CMS",
  effectiveDate: "2024-01-15",
  jurisdiction: "JH"
});

// 2. Work on it (update multiple times)
await api.update(myCase.id, { priority: "High" });
await api.update(myCase.id, { issueSummary: "Updated" });

// 3. Submit as draft when ready
await api.submitDraft(myCase.id, { 
  title: "My Case",
  code: "12345"
});

// 4. Submit as completed when finalized
await api.submitCompleted(myCase.id, {
  title: "My Case",
  code: "12345",
  requestType: "CR"
});

// 5. Clean up
await api.delete(myCase.id);
```

---

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| [API_REFERENCE.md](API_REFERENCE.md) | Full method documentation |
| [ENDPOINT_MAPPING.md](ENDPOINT_MAPPING.md) | Endpoint → Method mapping |
| [CHANGELOG_API_UPDATE.md](CHANGELOG_API_UPDATE.md) | Detailed change log |
| [API_UPDATE_SUMMARY.md](API_UPDATE_SUMMARY.md) | Visual summary |

---

## ⚠️ Breaking Changes

If your code uses these, update it:

| Old Method | New Method | Action |
|-----------|-----------|--------|
| `createDraft()` | `create()` | Use create, submit later |
| `saveDraft(id, data, ver)` | `update(id, data)` | Remove rowVersion param |
| `submit(id, data, ver)` | `submitCompleted(id, data)` | Rename, remove version |
| Response `rowVersion` | Removed | No longer needed |

---

## ✅ Verification

Test that everything works:

```javascript
// In browser console
import { createCaseApiDev } from './src/case-api-dev.mjs';
const api = createCaseApiDev();

// Quick test
const c = await api.create({ title: "X", requestType: "CR", workType: "Clinical Lab", requestSource: "CMS", effectiveDate: "2024-01-15", jurisdiction: "JH" });
const r = await api.get(c.id);
const u = await api.update(c.id, { priority: "High" });
const d = await api.submitDraft(c.id, u);
const f = await api.submitCompleted(c.id, d);
await api.delete(c.id);

console.log('✅ All endpoints working!');
```

---

## 🎯 Next Steps

1. ✅ Read [ENDPOINT_MAPPING.md](ENDPOINT_MAPPING.md) to understand endpoints
2. ✅ Run `testApi.fullTest()` to verify setup
3. ✅ Update your React components to use new methods
4. ✅ Test with your actual backend
5. ✅ Replace production API when ready

---

**Status:** ✅ All 7 endpoints updated  
**rowVersion:** ✅ Removed - no longer needed  
**New Methods:** ✅ submitDraft, submitCompleted added  
**Documentation:** ✅ Fully updated
