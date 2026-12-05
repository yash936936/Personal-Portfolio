# Technical Blog Publishing Workflow v1.1

**Status:** Approved editorial workflow. A private, bearer-protected DEV.to MCP endpoint is implemented under `portfolio/api/mcp.js`; it is not a claim that the endpoint is already connected to ChatGPT or that any article has been published. Hashnode discovery and the unified portfolio feed remain follow-up work.

## 1. Editorial identity and focus

The publication has a research-and-engineering identity. Its core areas are AI/ML, LLMs and NLP, agentic AI, memory architectures, software and system architecture, experiments, engineering decisions, and research explanations.

Write for technical readers who want to understand a problem, the mechanism behind a solution, the evidence, and the limits. Prefer depth and accuracy over publishing frequency.

## 2. Topic discovery

Choose topics from actual project work, research questions, implementation decisions, experiments, debugging, and gaps in existing explanations. A topic needs a clear reader problem and enough evidence to support the article. Do not publish a topic merely because it is trending.

## 3. Research and evidence standards

Separate three kinds of statements:
- **Verified implementation:** directly supported by source code, tests, project documentation, or reproducible inspection.
- **Experimental evidence:** tied to a named dataset, setup, baseline, metric, and run.
- **Interpretation or proposal:** clearly presented as analysis, a hypothesis, or future work.

Never fabricate sources, results, benchmark numbers, implementation details, user stories, or publication status. State evaluation limitations beside the relevant result. Synthetic evidence is not real-world validation.

## 4. Four opening anchors

Build the opening around four anchors:
1. **Hook:** a specific problem, capability gap, failure, unexpected result, or concrete scenario.
2. **Context:** why the problem matters to the reader.
3. **Knowledge gap:** what remains unanswered or difficult.
4. **Investigation:** what the article will examine and what evidence it will use.

The hook should create technical curiosity without clickbait. Avoid generic openings, exaggerated claims, and "In this blog..." introductions.

## 5. Writing process

Start with the problem and evidence, then explain the design. Use active voice, short paragraphs, precise terms, and concrete examples. Introduce one unfamiliar concept at a time. Explain the limits of analogies. Do not claim capabilities that the underlying project does not implement.

## 6. Article structure

A useful article usually moves through: opening, problem context, existing approach or baseline, design question, proposed mechanism, implementation, experiments or evidence, limitations, and takeaways. Adapt the structure to the subject rather than forcing every article into identical headings.

## 7. Visuals and code

Use diagrams when they explain architecture, data flow, sequence, or trade-offs more clearly than prose. Give each diagram one purpose and explain it in surrounding text. Include code only when it clarifies a real implementation detail. Keep code runnable or label it clearly as illustrative.

## 8. Examples and case studies

Use examples grounded in the project or a clearly labelled hypothetical. Do not invent customer stories or imply that a hypothetical scenario occurred. Remove secrets, personal data, private prompts, and sensitive logs.

## 9. Critical analysis

Explain alternatives, trade-offs, failure modes, and constraints. Distinguish what the system does from what it could do later. Include negative or inconclusive results when they materially affect the conclusion.

## 10. Publication restrictions

- Human approval is required before publishing or cross-posting.
- Do not publish automatically from a merge, commit, or portfolio sync.
- Do not include GitHub repository links in current or future blog articles.
- Do not use clickbait, unsupported claims, self-promotional filler, or unverified results.
- Do not expose private data, credentials, raw user conversations, or restricted evaluation cases.

## 11. Editorial review

Review technical accuracy, opening strength, structure, evidence, readability, links, code, diagrams, image rights, accessibility, metadata, and platform formatting. Verify that every claim matches the implementation and cited evidence. Resolve review comments before requesting publication approval.

## 12. Platform adaptation

### DEV.to: primary publishing platform

DEV.to is the primary host and first platform to receive an approved article. Prepare:
- title and concise description;
- relevant DEV.to tags;
- cover image with suitable rights and alt text;
- clean Markdown, headings, tables, code fences, and language labels;
- references and further resources;
- original authorship and a final editorial proofread.

Use the official DEV.to API for retrieval and draft management. The Vercel serverless MCP endpoint at `portfolio/api/mcp.js` exposes profile, article-list, article-read, draft-create, draft-update, and explicitly confirmed publish tools. Draft creation always sends `published: false`; updating is limited to the authenticated account's unpublished drafts. Publishing requires `confirm_publish: true` and the exact phrase `PUBLISH <article_id>`. Keep `DEVTO_API_KEY` and `MCP_ACCESS_TOKEN` in Vercel server-side environment variables. Never expose either value in Vite client variables or browser requests. The endpoint currently uses static bearer authentication and does not yet implement OAuth 2.1 for ChatGPT custom connectors.

### Hashnode: secondary long-form engineering platform

Adapt the approved article for Hashnode after the DEV.to publication is verified. Preserve the technical structure and depth while adapting title, description, tags, cover image, and publication metadata to Hashnode. Use the public publication RSS feed for discovery. The current Hashnode account does not have Pro, so do not depend on Pro-gated GraphQL API access for this workflow. RSS is read-only and does not create or edit drafts.

Set a canonical URL when a full copy is published on Hashnode and another platform remains the original source. Do not set a canonical URL that points to an unrelated or unavailable page. Record the canonical destination and verify it after publication.

### LinkedIn: distribution, not an article source

Create an independent LinkedIn post around the article's problem, one useful insight, or a specific result. Link to the original published article. Do not paste the full article into LinkedIn or treat LinkedIn as the content source of truth.

## 13. Publishing verification

Publishing is a human-approved action. After each platform publication, verify the live page and record:
- platform and publication status;
- platform article/post ID;
- verified canonical or original URL;
- published date;
- title and final metadata;
- any canonical URL configured on a cross-post.

Do not mark an article as published or verified based only on a successful API response or a draft URL. Open the public page and check the rendered content, code, images, metadata, and links.

## 14. Portfolio synchronization

DEV.to and Hashnode remain the sources of truth for externally published articles. The portfolio consumes their public article metadata and links readers to the original articles. It must not become a second manual publishing system.

Proposed flow:

```text
DEV.to API ───────┐
                  ├─> Server-side source adapters
Hashnode GraphQL ─┘          │
       Hashnode RSS fallback │
                             v
                   Normalize and validate
                             │
                     Deduplicate records
                             │
                  Cache normalized results
                             │
                  GET /api/editorial/feed
                             │
                   Existing /blog UI
                             │
                  Link to original article
```

The first portfolio integration should use **Option A: article cards link to the original platform page**. Do not render a second full copy of the external article in the portfolio for this phase.

The existing Blog page should keep its visual design and add only the necessary source attribution and source filters (DEV.to, Hashnode, and All). Article cards should show useful metadata such as source, category/tags, publication date, and reading time when the source provides them. Clicking a card opens the verified original URL.

The portfolio may retain local MDX for content that is intentionally site-native or during migration, but externally published articles must be read from the platforms rather than manually duplicated in the local index. Clearly distinguish local content from platform-hosted content.

### Normalized article record

The server adapter should map provider responses to a stable shape similar to:

```ts
type EditorialSource = "devto" | "hashnode";

interface ExternalArticle {
  source: EditorialSource;
  sourceId: string;
  title: string;
  description: string;
  tags: string[];
  coverImage?: string;
  publishedAt?: string;
  readingTimeMinutes?: number;
  originalUrl: string;
  canonicalUrl?: string;
}
```

Only expose published, public articles. Validate URLs and dates, tolerate optional or missing fields, and preserve provider IDs for traceability.

### Duplicate handling

Normalize URLs before comparing records. Prefer a verified canonical URL as the deduplication key; otherwise use the normalized original URL. If the same article appears on both platforms, show one card, retain both source references internally, and link to the agreed original source. Do not merge unrelated articles merely because their titles match.

### Server-side cache and failure behaviour

Fetch platform data on the server, not directly from the browser. Cache normalized results for 15–30 minutes. Keep provider credentials and secrets server-side. The endpoint should:
- fetch providers independently so one outage does not hide the other source;
- return the last known good cached result when a provider is temporarily unavailable;
- report source-level freshness and errors without exposing secrets;
- use bounded timeouts and handle rate limits;
- avoid logging API keys or full provider payloads;
- return a predictable empty state when no published items exist.

The frontend is a Vite SPA deployed on Vercel. A server-side DEV.to MCP endpoint now exists at `/api/mcp`; the normalized public editorial feed at `/api/editorial/feed` remains a follow-up implementation. Keep provider keys server-side and never use `VITE_*` variables for secrets. Keep the existing contact Worker separate.

### Canonical and SEO rules

Because Option A sends readers to the original platform page, the portfolio article card is a link/summary, not a duplicate article page. Do not create a portfolio article route that copies the full body by default.

If a later phase renders the full article body on the portfolio, define one canonical owner for that content and emit a canonical link to that verified source URL. For cross-posts, configure the platform's canonical URL to the original article where the platform supports it. Avoid indexing duplicate full-text copies.

The current static RSS and sitemap generation covers local MDX metadata. A future external-feed phase must add externally published article URLs to the appropriate discovery output without pretending that the portfolio hosts those pages. Keep the existing sitemap's portfolio routes distinct from external article URLs; use RSS links to original pages and do not create fake local article routes.

## 15. Maintenance and lifecycle

Keep a small publication record for each article so the team can distinguish drafted, approved, published, verified, synchronized, and sync-error states. Recheck source URLs and canonical metadata during periodic maintenance. If an article is updated on its source platform, the portfolio should reflect changed metadata after cache expiry without requiring a second manual edit.

## 16. Final publishing report

After an approved publication, report the platform, verified URL, publication date, canonical relationship, portfolio sync result, and any errors or pending work. Never report publication as complete until the public page and portfolio record have been checked.

## 17. Operating rules

- Accuracy, evidence, and depth take priority over frequency.
- Approval comes before every external publication.
- DEV.to is primary; Hashnode is secondary; LinkedIn is distribution.
- External platforms own the published article; the portfolio discovers and links to it.
- The portfolio uses server-side normalized data, a 15–30 minute cache, deduplication, and cached fallback.
- Keep article cards linked to originals in the first integration phase.
- Preserve the existing Blog UI; add source attribution and filters rather than redesigning it.
- Do not claim API integration, caching, canonical configuration, or publication until it is implemented and verified.


## 18. Implementation status

- **Implemented in this repository:** authenticated DEV.to MCP route, account profile and article reads, draft creation, draft-only updates, and an explicitly confirmed publish operation.
- **Requires Vercel configuration:** `DEVTO_API_KEY` and a strong `MCP_ACCESS_TOKEN` must be added as server-side environment variables before the endpoint accepts requests.
- **Not implemented:** OAuth 2.1 for ChatGPT custom connector authentication, ChatGPT connection itself, Hashnode RSS adapter, normalized public feed endpoint, portfolio source filters, and automatic external publication.
- **Not permitted:** publishing from a Git merge, deployment, or feed synchronization. A publication action must be separately requested and confirmed.
