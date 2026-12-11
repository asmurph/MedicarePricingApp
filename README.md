# Medicare Pricing Workspace

A frontend for the Medicare pricing workflow, built with JavaScript and webpack.
The new-case form calls the existing authenticated cases API. The other screens
still use illustrative data and are not connected to the API.

## Run locally

Install dependencies with `npm install`. Set these public SPA settings in the
PowerShell session before running `npm start`:

```powershell
$env:PRICING_CLIENT_ID = "<SPA application client ID>"
$env:PRICING_TENANT_ID = "<Entra tenant ID>"
$env:PRICING_API_SCOPE = "api://<API client ID>/access_as_user"
$env:PRICING_API_BASE_URL = "http://localhost:5000"
npm start
```

Open http://localhost:3000. Accessing cases requires an existing signed-in
session; the application does not currently provide a sign-in control. The API
must be running, configured for SQL Server and Entra authentication, and allow
`http://localhost:3000` as a CORS origin. Register that same URL as an SPA
redirect URI and grant the SPA access to the API's delegated scope. Do not put
client secrets or database credentials in frontend settings. These settings are
embedded in the bundle, so restart the dev server or rebuild after changing them.
For non-local APIs use HTTPS.

The form uses `POST /api/cases/drafts` for a new draft, `PUT /api/cases/{id}`
to update it, and `POST /api/cases/{id}/submit` to submit it. Submitting without
a prior draft uses `POST /api/cases`. After saving, the URL contains the draft
ID; keep it to reopen the draft. The illustrative work queue does not yet list
saved cases. Select up to 25 attachments (25 MB each); they are uploaded when
you save or submit. Removing an existing attachment takes effect on the next
successful save. Work-portion editing is not available in this form; existing
work portions are retained when reopening a draft.

Database fields not supported by the current API are shown disabled and are not
saved. The API also requires intake fields that are not in the supplied table
definition; the API's data model must be reconciled with the database before the
two can fully match.

Use `npm run build` to generate the production bundle in `dist`. Built-in
`fetch` handles HTTP calls; Axios is not required.

The shared navigation and application shell are in `src/app.js`. Each navigation
screen has its own module in `src/pages`; reusable markup, example data, and
preview state are in `src/ui.js`, `src/data.js`, and `src/state.js`.
