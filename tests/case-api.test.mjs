import { test } from "node:test";
import assert from "node:assert/strict";
import { createCaseApi } from "../src/case-api.mjs";

test("draft creation, updates and submission use the API contract", async () => {
  const calls = [];
  const api = createCaseApi({
    baseUrl: "http://localhost:5000",
    getToken: async () => "test-token",
    fetchImpl: async (url, options) => {
      calls.push({ url, ...options, body: JSON.parse(options.body) });
      return new Response(JSON.stringify({ id: "case-id", rowVersion: "version-2", status: "Draft" }), { status: 200 });
    }
  });
  const payload = { title: "Test", codeMode: "pending" };
  await api.saveDraft(payload);
  const saved = { id: "case-id", rowVersion: "version-1" };
  await api.saveDraft(payload, saved);
  await api.submit(payload, saved);
  await api.submit(payload);
  assert.deepEqual(calls.map(({ url, method }) => [url, method]), [
    ["http://localhost:5000/api/cases/drafts", "POST"],
    ["http://localhost:5000/api/cases/case-id/draft", "PUT"],
    ["http://localhost:5000/api/cases/case-id/submit", "POST"],
    ["http://localhost:5000/api/cases", "POST"]
  ]);
  assert.equal(calls[0].body.submit, false);
  assert.equal(calls[1].body.rowVersion, "version-1");
  assert.equal(calls[2].body.submit, true);
  assert.equal(calls[3].body.rowVersion, null);
  assert.equal(calls[0].headers.Authorization, "Bearer test-token");
});

test("loads saved drafts from the draft endpoint", async () => {
  let requested;
  const api = createCaseApi({
    baseUrl: "http://localhost:5000",
    getToken: async () => "token",
    fetchImpl: async (url) => {
      requested = url;
      return new Response(JSON.stringify({ id: "case-id", status: "Draft", data: { title: "Test" }, rowVersion: "AQ==" }), { status: 200 });
    }
  });
  const draft = await api.getDraft("case-id");
  assert.equal(requested, "http://localhost:5000/api/cases/case-id/draft");
  assert.equal(draft.data.title, "Test");
});

test("API validation errors and uncertain network failures are surfaced", async () => {
  const config = { baseUrl: "http://localhost:5000", getToken: async () => "token" };
  const invalid = createCaseApi({ ...config, fetchImpl: async () => new Response(JSON.stringify({
    title: "Invalid request", errors: { title: ["A case title is required."] }
  }), { status: 400 }) });
  await assert.rejects(invalid.saveDraft({}), /title: A case title is required/);

  const offline = createCaseApi({ ...config, fetchImpl: async () => { throw new Error("offline"); } });
  await assert.rejects(offline.saveDraft({}), (error) => error.uncertain && /check the API before retrying/i.test(error.message));

  const serverError = createCaseApi({ ...config, fetchImpl: async () => new Response(null, { status: 500 }) });
  await assert.rejects(serverError.saveDraft({}), (error) => error.uncertain && /500/.test(error.message));
});

test("refuses to send bearer tokens to an insecure nonlocal API", () => {
  assert.throws(() => createCaseApi({ baseUrl: "http://example.com", getToken: async () => "token" }), /must use HTTPS/);
});

test("uploads each attachment as multipart and deletes pending files", async () => {
  const calls = [];
  const api = createCaseApi({
    baseUrl: "http://localhost:5000",
    getToken: async () => "token",
    fetchImpl: async (url, options) => {
      calls.push({ url, ...options });
      return options.method === "DELETE"
        ? new Response(null, { status: 204 })
        : new Response(JSON.stringify({ id: "attachment-id", name: "test.txt" }), { status: 201 });
    }
  });
  const file = new File(["example"], "test.txt", { type: "text/plain" });
  const result = await api.uploadAttachment(file, "case-id");
  assert.equal(result.id, "attachment-id");
  assert.equal(calls[0].url, "http://localhost:5000/api/cases/case-id/draft/attachments");
  assert.equal(calls[0].body.get("file").name, "test.txt");
  assert.equal(calls[0].headers["Content-Type"], undefined);
  assert.equal(calls[0].headers.Authorization, "Bearer token");
  await api.deleteAttachment(result.id, "case-id");
  assert.equal(calls[1].url, "http://localhost:5000/api/cases/case-id/draft/attachments/attachment-id");
  assert.equal(calls[1].method, "DELETE");
});
