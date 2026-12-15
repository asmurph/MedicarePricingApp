/**
 * Integration Example: Modifying new-case.js to support dev API testing
 * 
 * Replace the api() function at line 106-108 in new-case.js with this code:
 */

// At the top of new-case.js, add:
import { createCaseApiDev } from "../case-api-dev.mjs";

// Then replace the api() function (around line 106) with this:

// Check if we're in dev/test mode
const USE_DEV_API = new URLSearchParams(window.location.search).has('dev');

function api() {
  if (USE_DEV_API) {
    // Use dev API without authentication
    console.log("🧪 Using DEV API (no authentication required)");
    return createCaseApiDev({ baseUrl: "https://localhost:7205" });
  } else {
    // Use production API with authentication
    console.log("🔒 Using PRODUCTION API (authentication required)");
    return createCaseApi({ baseUrl: PRICING_CONFIG.apiBaseUrl, getToken: getAccessToken });
  }
}

/*
 * Usage:
 * 
 * Production mode (default):
 *   http://localhost:3000/pages/new-case
 * 
 * Dev/Testing mode:
 *   http://localhost:3000/pages/new-case?dev
 * 
 * The API client will automatically switch between:
 * - Production: Requires authentication via getAccessToken()
 * - Dev: No authentication, connects to localhost:7205
 */

// Optional: Add a visual indicator in the UI
export function getApiMode() {
  return USE_DEV_API ? "dev" : "production";
}

// Optional: Toggle between modes programmatically
export function setDevMode(enabled) {
  const url = new URL(window.location);
  if (enabled) {
    url.searchParams.set('dev', '');
  } else {
    url.searchParams.delete('dev');
  }
  window.location.href = url.toString();
}
