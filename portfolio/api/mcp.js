import { timingSafeEqual } from "node:crypto";

const SERVER_INFO = { name: "yash-devto-mcp", version: "1.0.0" };
const PROTOCOL_VERSION = "2025-11-25";
const MAX_BODY_LENGTH = 300_000;
const DEVTO_BASE = "https://dev.to/api";

const tools = [
  {
    name: "devto_get_profile",
    description: "Read the authenticated DEV.to profile associated with the configured API key.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "devto_list_articles",
    description: "List the authenticated user's DEV.to articles. Choose all, published, or drafts.",
    inputSchema: {
      type: "object",
      properties: {
        state: { type: "string", enum: ["all", "published", "drafts"], default: "all" },
        page: { type: "integer", minimum: 1, maximum: 100, default: 1 },
        per_page: { type: "integer", minimum: 1, maximum: 100, default: 30 },
      },
      additionalProperties: false,
    },
  },
  {
    name: "devto_get_article",
    description: "Read one of the authenticated user's articles, including a draft, by article ID.",
    inputSchema: {
      type: "object",
      properties: { article_id: { type: "integer", minimum: 1 } },
      required: ["article_id"],
      additionalProperties: false,
    },
  },
  {
    name: "devto_create_draft",
    description: "Create a DEV.to draft. This tool always sets published=false and never publishes.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", minLength: 1, maxLength: 200 },
        body_markdown: { type: "string", minLength: 1, maxLength: 200000 },
        description: { type: "string", maxLength: 250 },
        tags: { type: "array", items: { type: "string", minLength: 1, maxLength: 30 }, maxItems: 4 },
        main_image: { type: "string", format: "uri" },
        canonical_url: { type: "string", format: "uri" },
      },
      required: ["title", "body_markdown"],
      additionalProperties: false,
    },
  },
  {
    name: "devto_update_draft",
    description: "Update an existing unpublished draft owned by the authenticated account. Published articles are rejected.",
    inputSchema: {
      type: "object",
      properties: {
        article_id: { type: "integer", minimum: 1 },
        title: { type: "string", minLength: 1, maxLength: 200 },
        body_markdown: { type: "string", minLength: 1, maxLength: 200000 },
        description: { type: "string", maxLength: 250 },
        tags: { type: "array", items: { type: "string", minLength: 1, maxLength: 30 }, maxItems: 4 },
        main_image: { type: "string", format: "uri" },
        canonical_url: { type: "string", format: "uri" },
      },
      required: ["article_id"],
      additionalProperties: false,
    },
  },
  {
    name: "devto_publish_article",
    description: "Publish one of the authenticated user's drafts. Requires confirm_publish=true and the exact confirmation phrase PUBLISH <article_id>.",
    inputSchema: {
      type: "object",
      properties: {
        article_id: { type: "integer", minimum: 1 },
        confirm_publish: { type: "boolean", const: true },
        confirmation_phrase: { type: "string" },
      },
      required: ["article_id", "confirm_publish", "confirmation_phrase"],
      additionalProperties: false,
    },
  },
];

function json(res, status, body, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  for (const [key, value] of Object.entries(extraHeaders)) res.setHeader(key, value);
  res.end(body === null ? "" : JSON.stringify(body));
}

function authorized(req) {
  const expected = process.env.MCP_ACCESS_TOKEN;
  const header = req.headers.authorization;
  if (!expected || typeof header !== "string" || !header.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(header.slice(7));
  const secret = Buffer.from(expected);
  return supplied.length === secret.length && timingSafeEqual(supplied, secret);
}

function parseBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    if (req.body.length > MAX_BODY_LENGTH) throw new Error("Request body is too large.");
    return JSON.parse(req.body);
  }
  return {};
}

function assertPositiveInteger(value, name) {
  if (!Number.isInteger(value) || value < 1) throw new Error(`${name} must be a positive integer.`);
}

function validateUrl(value, name) {
  if (value === undefined) return;
  let parsed;
  try { parsed = new URL(value); } catch { throw new Error(`${name} must be a valid URL.`); }
  if (parsed.protocol !== "https:") throw new Error(`${name} must use HTTPS.`);
}

async function devtoRequest(path, method = "GET", payload) {
  const apiKey = process.env.DEVTO_API_KEY;
  if (!apiKey) throw new Error("DEVTO_API_KEY is not configured on the server.");
  const response = await fetch(`${DEVTO_BASE}${path}`, {
    method,
    headers: {
      "api-key": apiKey,
      Accept: "application/vnd.forem.api-v1+json",
      "Content-Type": "application/json",
    },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { message: "DEV.to returned a non-JSON response." }; }
  if (!response.ok) {
    const message = typeof data?.error === "string" ? data.error : `DEV.to API returned HTTP ${response.status}.`;
    throw new Error(message);
  }
  return data;
}

async function ownArticles(state = "all", page = 1, perPage = 30) {
  const endpoint = state === "drafts" ? "/articles/me/unpublished"
    : state === "published" ? "/articles/me/published" : "/articles/me/all";
  return devtoRequest(`${endpoint}?page=${page}&per_page=${perPage}`);
}

async function findOwnedDraft(articleId) {
  assertPositiveInteger(articleId, "article_id");
  const drafts = await ownArticles("drafts", 1, 100);
  const article = Array.isArray(drafts) ? drafts.find((item) => item.id === articleId) : null;
  if (!article) throw new Error("Draft not found in the authenticated account. Only your own unpublished drafts can be changed.");
  return article;
}

function textResult(value) {
  return { content: [{ type: "text", text: JSON.stringify(value, null, 2) }] };
}

async function callTool(name, args) {
  switch (name) {
    case "devto_get_profile":
      return textResult(await devtoRequest("/users/me"));

    case "devto_list_articles": {
      const state = args.state ?? "all";
      const page = args.page ?? 1;
      const perPage = args.per_page ?? 30;
      if (!["all", "published", "drafts"].includes(state)) throw new Error("Invalid article state.");
      if (!Number.isInteger(page) || page < 1 || page > 100) throw new Error("page must be between 1 and 100.");
      if (!Number.isInteger(perPage) || perPage < 1 || perPage > 100) throw new Error("per_page must be between 1 and 100.");
      return textResult(await ownArticles(state, page, perPage));
    }

    case "devto_get_article": {
      assertPositiveInteger(args.article_id, "article_id");
      const [drafts, published] = await Promise.all([
        ownArticles("drafts", 1, 100),
        ownArticles("published", 1, 100),
      ]);
      const article = [...(Array.isArray(drafts) ? drafts : []), ...(Array.isArray(published) ? published : [])]
        .find((item) => item.id === args.article_id);
      if (!article) throw new Error("Article not found in the authenticated account.");
      return textResult(article);
    }

    case "devto_create_draft": {
      if (typeof args.title !== "string" || !args.title.trim()) throw new Error("title is required.");
      if (typeof args.body_markdown !== "string" || !args.body_markdown.trim()) throw new Error("body_markdown is required.");
      if (args.tags && (!Array.isArray(args.tags) || args.tags.length > 4)) throw new Error("DEV.to supports at most four tags.");
      validateUrl(args.main_image, "main_image");
      validateUrl(args.canonical_url, "canonical_url");
      const article = {
        title: args.title.trim(),
        body_markdown: args.body_markdown,
        published: false,
        ...(args.description ? { description: args.description } : {}),
        ...(args.tags ? { tags: args.tags.map((tag) => tag.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 30)) } : {}),
        ...(args.main_image ? { main_image: args.main_image } : {}),
        ...(args.canonical_url ? { canonical_url: args.canonical_url } : {}),
      };
      return textResult(await devtoRequest("/articles", "POST", { article }));
    }

    case "devto_update_draft": {
      const current = await findOwnedDraft(args.article_id);
      const article = { published: false };
      for (const key of ["title", "body_markdown", "description", "main_image", "canonical_url"]) {
        if (args[key] !== undefined) article[key] = args[key];
      }
      if (args.tags !== undefined) {
        if (!Array.isArray(args.tags) || args.tags.length > 4) throw new Error("DEV.to supports at most four tags.");
        article.tags = args.tags.map((tag) => tag.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 30));
      }
      if (Object.keys(article).length === 1) throw new Error("Provide at least one field to update.");
      validateUrl(article.main_image, "main_image");
      validateUrl(article.canonical_url, "canonical_url");
      if (current.published) throw new Error("Published articles cannot be edited through the draft tool.");
      return textResult(await devtoRequest(`/articles/${args.article_id}`, "PUT", { article }));
    }

    case "devto_publish_article": {
      assertPositiveInteger(args.article_id, "article_id");
      if (args.confirm_publish !== true || args.confirmation_phrase !== `PUBLISH ${args.article_id}`) {
        throw new Error(`Publishing blocked. To confirm, pass confirm_publish=true and confirmation_phrase="PUBLISH ${args.article_id}".`);
      }
      await findOwnedDraft(args.article_id);
      return textResult(await devtoRequest(`/articles/${args.article_id}`, "PUT", { article: { published: true } }));
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

async function handleRpc(message) {
  if (!message || typeof message !== "object" || message.jsonrpc !== "2.0" || typeof message.method !== "string") {
    return { jsonrpc: "2.0", id: message?.id ?? null, error: { code: -32600, message: "Invalid JSON-RPC request." } };
  }
  const id = message.id;
  if (message.method === "notifications/initialized" || message.method.startsWith("notifications/")) return null;
  if (message.method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: "DEV.to account tools. Draft creation and editing are safe by default. Publishing requires the exact confirmation phrase for the target article ID.",
      },
    };
  }
  if (message.method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (message.method === "tools/list") return { jsonrpc: "2.0", id, result: { tools } };
  if (message.method === "tools/call") {
    const name = message.params?.name;
    const args = message.params?.arguments ?? {};
    try {
      const result = await callTool(name, args);
      return { jsonrpc: "2.0", id, result };
    } catch (error) {
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: error instanceof Error ? error.message : "Tool call failed." }], isError: true } };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found." } };
}

export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept, Mcp-Protocol-Version");
  res.setHeader("Vary", "Origin");

  if (req.method === "OPTIONS") return json(res, 204, null);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return json(res, 405, { error: "Use POST for MCP JSON-RPC requests." });
  }
  if (!process.env.MCP_ACCESS_TOKEN) return json(res, 503, { error: "MCP_ACCESS_TOKEN is not configured." });
  if (!authorized(req)) return json(res, 401, { error: "Unauthorized." }, { "WWW-Authenticate": "Bearer" });

  let message;
  try {
    message = parseBody(req);
  } catch {
    return json(res, 400, { error: "Invalid or oversized JSON request." });
  }
  if (Array.isArray(message)) return json(res, 400, { error: "JSON-RPC batch requests are not supported." });

  const response = await handleRpc(message);
  if (response === null) return json(res, 202, null);
  return json(res, 200, response);
}
