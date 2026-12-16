# Medicare Pricing Workspace

A frontend for the Medicare pricing workflow, built with JavaScript and webpack.
The new-case form and work queue call the cases API. Other screens may still
show illustrative data.

## Run locally

Install dependencies with `npm install`. For the local development API, start
the app with `npm start`. The new-case form uses the local API's development
token endpoint when Entra settings are not configured.

For Entra authentication, set these public SPA settings in the PowerShell
session before running `npm start`:

```powershell
$env:PRICING_CLIENT_ID = "<SPA application client ID>"
$env:PRICING_TENANT_ID = "<Entra tenant ID>"
$env:PRICING_API_SCOPE = "api://<API client ID>/access_as_user"
$env:PRICING_API_BASE_URL = "https://localhost:7205"
npm start
```

Open http://localhost:3000. Entra authentication requires an existing signed-in
session; the application does not currently provide a sign-in control. The API
must be running, configured for SQL Server and Entra authentication, and allow
`http://localhost:3000` as a CORS origin. Register that same URL as an SPA
redirect URI and grant the SPA access to the API's delegated scope. Do not put
client secrets or database credentials in frontend settings. These settings are
embedded in the bundle, so restart the dev server or rebuild after changing them.
For non-local APIs use HTTPS. The local API's HTTPS certificate must also be
trusted by the browser; for an ASP.NET Core development certificate, run
`dotnet dev-certs https --trust` and follow the trust prompt.

The form uses `POST /api/cases/drafts` for a new draft and
`GET`/`PUT /api/cases/{id}/draft` to reopen and update it. After saving, the URL
contains the draft ID. Up to 25 attachments (25 MB each) can be uploaded, and
removal of an existing attachment takes effect on the next save. If an
attachment operation has an unknown outcome, reload the draft before retrying.
The API project requires its intake-column migration before these endpoints can
be used. Case submission is separate from draft saving.

The work queue supports column sorting and client-side paging of loaded cases.

Use `npm run build` to generate the production bundle in `dist`. Built-in
`fetch` handles HTTP calls; Axios is not required.

The shared navigation and application shell are in `src/app.js`. Each navigation
screen has its own module in `src/pages`; reusable markup, example data, and
preview state are in `src/ui.js`, `src/data.js`, and `src/state.js`.
