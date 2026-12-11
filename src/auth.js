import { InteractionRequiredAuthError, PublicClientApplication } from "@azure/msal-browser";

let clientPromise;

function getClient() {
  if (!PRICING_CONFIG.clientId || !PRICING_CONFIG.tenantId || !PRICING_CONFIG.apiScope) {
    throw new Error("Entra sign-in is not configured. Set PRICING_CLIENT_ID, PRICING_TENANT_ID, and PRICING_API_SCOPE, then restart the app.");
  }
  if (!clientPromise) {
    const client = new PublicClientApplication({
      auth: {
        clientId: PRICING_CONFIG.clientId,
        authority: `https://login.microsoftonline.com/${encodeURIComponent(PRICING_CONFIG.tenantId)}`,
        redirectUri: window.location.origin
      },
      cache: { cacheLocation: "sessionStorage" }
    });
    clientPromise = client.initialize().then(() => client).catch((error) => {
      clientPromise = undefined;
      throw error;
    });
  }
  return clientPromise;
}

export async function signIn() {
  const client = await getClient();
  const result = await client.loginPopup({ scopes: [PRICING_CONFIG.apiScope] });
  client.setActiveAccount(result.account);
  return result.account;
}

export async function getAccessToken() {
  const client = await getClient();
  const account = client.getActiveAccount() || client.getAllAccounts()[0];
  if (!account) throw new Error("An existing signed-in session is required to access cases.");
  const request = { account, scopes: [PRICING_CONFIG.apiScope] };
  try {
    return (await client.acquireTokenSilent(request)).accessToken;
  } catch (error) {
    if (!(error instanceof InteractionRequiredAuthError)) throw error;
    return (await client.acquireTokenPopup(request)).accessToken;
  }
}
