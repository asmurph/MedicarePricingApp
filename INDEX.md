# 🎯 Medicare Pricing - CRUD Testing Setup

**Complete CRUD testing solution for local dev API at `https://localhost:7205`**

---

## 📖 Start Here

### New to this setup?
👉 Read [CRUD_QUICK_START.md](./CRUD_QUICK_START.md) first (5 min read)

It covers:
- 3 testing options (pick your favorite)
- Quick code examples
- Basic troubleshooting

---

## 🚀 Three Ways to Test

### 1️⃣ Browser Console (Fastest - 2 min)
Press F12 → Console tab → Paste code:
```javascript
import { createCaseApiDev } from './src/case-api-dev.mjs';
const api = createCaseApiDev();
await api.create({ title: "Test", requestType: "CR", ... });
```

### 2️⃣ Standalone HTML Tester (Easiest - 1 min)
Open `dev-api-tester.html` in browser
- Fill form fields
- Click buttons
- See results instantly

### 3️⃣ React App Integration (Full - 10 min)
1. Copy code from `API_INTEGRATION_EXAMPLE.js`
2. Modify `src/pages/new-case.js`
3. Access app with `?dev` parameter

---

## 📚 Documentation Index

| Document | Purpose | Read Time |
|----------|---------|-----------|
| [CRUD_QUICK_START.md](./CRUD_QUICK_START.md) | 3-step overview | 5 min |
| [DEV_API_TESTING.md](./DEV_API_TESTING.md) | Complete guide | 10 min |
| [API_REFERENCE.md](./API_REFERENCE.md) | Method reference | lookup |
| [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) | Cheat sheet | 2 min |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design | 15 min |
| [FILE_INVENTORY.md](./FILE_INVENTORY.md) | All files listed | 5 min |

---

## 💻 Code Files

### API Clients

| File | Purpose |
|------|---------|
| [src/case-api-dev.mjs](./src/case-api-dev.mjs) | Dev API client (no auth) |
| [src/case-api-dev-test.mjs](./src/case-api-dev-test.mjs) | Test utilities |

### UI

| File | Purpose |
|------|---------|
| [dev-api-tester.html](./dev-api-tester.html) | Standalone HTML tester |

### Examples

| File | Purpose |
|------|---------|
| [API_INTEGRATION_EXAMPLE.js](./API_INTEGRATION_EXAMPLE.js) | React integration code |

---

## ✨ Available Operations

```javascript
// CREATE
await api.create({ title: "...", requestType: "...", ... })

// READ
await api.get("case-id")
await api.list()

// UPDATE
await api.update("id", { priority: "High" })

// SUBMIT
await api.submitDraft("id", { ...data })
await api.submitCompleted("id", { ...data })

// DELETE
await api.delete("case-id")

// FILES
await api.uploadAttachment(file, caseId)
await api.deleteAttachment("attachment-id")
```

---

## 🔗 Your Dev API

```
Base URL       : https://localhost:7205
Swagger Docs   : https://localhost:7205/swagger/index.html
Authentication : None (dev testing!)
Status         : Ready when you start .NET server
```

---

## ⚡ Quick Verification

Run this in browser console to verify setup:

```javascript
import { testApi } from './src/case-api-dev-test.mjs'
await testApi.fullTest()
```

Expected: ✅ Full CRUD test completed successfully!

---

## 📋 Field Reference

### Required
- `title` - Case title (max 200 chars)
- `requestType` - CR, TDLR, Internal Inquiry, etc.
- `workType` - Ambulatory Surgical Center, Blood products, Clinical Lab, etc.
- `requestSource` - CMS, Contractor, Internal
- `effectiveDate` - Date (YYYY-MM-DD)
- `jurisdiction` - JH, JL, JN, ALL

### Optional
- `priority` - High, Medium, Low
- `code` - CPT/HCPCS code
- `dueDate` - Date
- `assignee` - Staff name
- `issueSummary` - Brief summary
- Plus 15+ other optional fields

See [API_REFERENCE.md](./API_REFERENCE.md) for complete list.

---

## 🧪 Testing Workflow

```
1. Create new case
2. Read it back (verify created)
3. Update fields
4. List all cases (verify in list)
5. Delete it
6. Verify it's gone
```

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| "Could not reach API" | Check https://localhost:7205/swagger is accessible |
| "Missing fields" (400) | Verify required fields in API_REFERENCE.md |
| "Row version mismatch" (409) | Read case again, get new rowVersion, retry |
| "Auth error" (401/403) | Using wrong API client - use createCaseApiDev |
| Import errors | Use correct path: './src/case-api-dev.mjs' |

See [DEV_API_TESTING.md](./DEV_API_TESTING.md) for more troubleshooting.

---

## 🎯 Next Steps

1. **Pick a method** (Console / HTML / React)
2. **Read CRUD_QUICK_START.md** (5 min)
3. **Run your first CREATE**
4. **Run fullTest()** for complete demo
5. **Modify your app** to use dev API
6. **Test all operations**
7. **Iterate your backend** based on results

---

## 📊 File Locations

```
MedicarePricing/
├── src/
│   ├── case-api-dev.mjs              ⭐ (NEW)
│   ├── case-api-dev-test.mjs         ⭐ (NEW)
│   ├── case-api.mjs                  (existing)
│   ├── pages/
│   │   └── new-case.js               (modify with example)
│   └── ...
├── dev-api-tester.html               ⭐ (NEW)
├── CRUD_QUICK_START.md               📖 (NEW)
├── DEV_API_TESTING.md                📖 (NEW)
├── API_REFERENCE.md                  📖 (NEW)
├── QUICK_REFERENCE.md                📖 (NEW)
├── ARCHITECTURE.md                   📖 (NEW)
├── FILE_INVENTORY.md                 📖 (NEW)
├── API_INTEGRATION_EXAMPLE.js        💻 (NEW)
└── INDEX.md                          📋 (THIS FILE)
```

---

## 💡 Tips

✅ **Keep these open while testing:**
- [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - for quick lookups
- [API_REFERENCE.md](./API_REFERENCE.md) - for detailed method info

✅ **Always save rowVersion** from API responses

✅ **Handle 409 errors** by refreshing and retrying

✅ **Test error cases** (missing fields, invalid values)

✅ **Check Network tab** in DevTools to see API requests

---

## 📞 Quick Links

| Need | Resource |
|------|----------|
| Get started | [CRUD_QUICK_START.md](./CRUD_QUICK_START.md) |
| Test visually | [dev-api-tester.html](./dev-api-tester.html) |
| Look up method | [API_REFERENCE.md](./API_REFERENCE.md) |
| Cheat sheet | [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) |
| Understand design | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| See all files | [FILE_INVENTORY.md](./FILE_INVENTORY.md) |
| Integrate in app | [API_INTEGRATION_EXAMPLE.js](./API_INTEGRATION_EXAMPLE.js) |

---

## ✅ Feature Checklist

- ✅ Create cases (submitted or draft)
- ✅ Read single case or list all
- ✅ Update case fields
- ✅ Delete cases
- ✅ Submit cases
- ✅ Upload/delete attachments
- ✅ Optimistic concurrency control (rowVersion)
- ✅ Error handling with helpful messages
- ✅ No authentication required
- ✅ No build step needed
- ✅ Browser console testing
- ✅ Interactive HTML UI
- ✅ React app integration
- ✅ Comprehensive documentation
- ✅ Full CRUD test suite

---

## 🚀 You're Ready!

Pick your testing method above and dive in! 

**Questions?** Check [CRUD_QUICK_START.md](./CRUD_QUICK_START.md) or [DEV_API_TESTING.md](./DEV_API_TESTING.md)

**Need help?** Look at [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) for common operations

**Want to understand it?** Read [ARCHITECTURE.md](./ARCHITECTURE.md) for system design

---

**Happy Testing! 🧪✨**

Last Updated: 2024
Version: 1.0
Status: ✅ Ready to Use
