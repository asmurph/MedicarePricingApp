export function createCaseApi({ baseUrl, getToken, fetchImpl = fetch }) {
  const base = new URL(baseUrl);
  if ((base.protocol !== "https:" && !(base.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname))) || base.username || base.password || base.search || base.hash) {
    throw new Error("The API URL must use HTTPS, except for a local HTTP server, and must not contain credentials, a query, or a fragment.");
  }
  const url = base.href.replace(/\/+$/, "");

  async function request(path, method = "GET", data, multipart = false) {
    const token = await getToken();
    const options = { method, headers: { Authorization: `Bearer ${token}` } };
    if (data !== undefined) {
      if (multipart) options.body = data;
      else {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(data);
      }
    }
    let response;
    try {
      response = await fetchImpl(`${url}${path}`, options);
    } catch (error) {
      const failure = new Error("Could not reach the API. Check the API URL, server, and CORS settings. If a save was interrupted, check the API before retrying.", { cause: error });
      failure.uncertain = method !== "GET";
      throw failure;
    }
    const text = await response.text();
    let result;
    if (text) {
      try { result = JSON.parse(text); } catch { result = null; }
    }
    if (!response.ok) {
      const details = result && typeof result === "object"
        ? [result.title, result.detail, ...Object.entries(result.errors || {}).map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(" ") : messages}`)].filter(Boolean).join(" ")
        : "";
      const failure = new Error(`API request failed (${response.status}).${details ? ` ${details}` : ""}`);
      failure.uncertain = method !== "GET" && response.status >= 500;
      throw failure;
    }
    if (response.status === 204) return null;
    if (!result || typeof result !== "object") {
      const failure = new Error("The API returned an invalid response. Check the case before retrying.");
      failure.uncertain = method !== "GET";
      throw failure;
    }
    return result;
  }

  return {
    get: (id) => request(`/api/cases/${encodeURIComponent(id)}`),
    getDraft: (id) => request(`/api/cases/${encodeURIComponent(id)}/draft`),
    list: () => request("/api/cases"),
    uploadAttachment: (file, caseId) => {
      const form = new FormData();
      form.append("file", file);
      return request(`/api/cases/${encodeURIComponent(caseId)}/draft/attachments`, "POST", form, true);
    },
    deleteAttachment: (id, caseId) => request(`/api/cases/${encodeURIComponent(caseId)}/draft/attachments/${encodeURIComponent(id)}`, "DELETE"),
    saveDraft: (data, saved) => saved
      ? request(`/api/cases/${encodeURIComponent(saved.id)}/draft`, "PUT", { ...data, submit: false, rowVersion: saved.rowVersion })
      : request("/api/cases/drafts", "POST", { ...data, submit: false, rowVersion: null }),
    submit: (data, saved) => saved
      ? request(`/api/cases/${encodeURIComponent(saved.id)}/submit`, "POST", { ...data, submit: true, rowVersion: saved.rowVersion })
      : request("/api/cases", "POST", { ...data, submit: true, rowVersion: null })
  };
}
