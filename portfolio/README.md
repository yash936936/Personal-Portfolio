# Personal Portfolio

A React and TypeScript portfolio for AI systems engineering, applied machine learning, software architecture and technical research. The frontend is built with Vite and React Router. Contact-form submissions are handled by a separate Cloudflare Worker.

## Requirements

- Node.js 22.12+ (Vite 8 and Wrangler 4.166 compatibility)
- npm
- A Cloudflare account and Wrangler access only when running or deploying the contact Worker
- A Resend API key for contact-form email delivery

## Frontend setup

```bash
cd portfolio
npm ci
npm run dev
```

Vite starts the development server at `http://localhost:5173`.

Optional: copy `.env.example` to `.env.local` when using a local contact Worker:

```dotenv
VITE_CONTACT_API_URL=http://127.0.0.1:8787
```

Restart Vite after changing environment variables. When this variable is omitted, the frontend uses the deployed contact Worker URL in `src/pages/Contact.tsx`.

### Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript project checks and create the production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run check:links` | Check internal routes, sitemap destinations, image alt attributes, safe external links and unresolved placeholders |

Build locally with:

```bash
npm run build
npm run preview
```

The production output is written to `portfolio/dist/`.

## Architecture

```text
portfolio/
├── public/
│   ├── og-image.svg        # Social sharing image
│   ├── robots.txt
│   ├── sitemap.xml
│   └── favicon.svg
└── src/
    ├── components/
    │   ├── sections/       # Homepage sections
    │   ├── Nav.tsx         # Responsive site navigation
    │   ├── Footer.tsx
    │   └── RouteMetadata.tsx
    ├── data/
    │   ├── content.ts      # Homepage and project content
    │   └── editorial.ts    # Blog posts and article content
    ├── hooks/              # Scroll and reveal behavior
    ├── pages/
    │   ├── Home.tsx
    │   ├── Work.tsx
    │   ├── Blog.tsx
    │   ├── Article.tsx
    │   ├── About.tsx
    │   └── Contact.tsx
    ├── App.tsx             # Route definitions and app shell
    └── index.css           # Design tokens, global styles, reduced motion
```

### Main routes

| Route | Content |
| --- | --- |
| `/` | Homepage and service overview |
| `/work` | Project case studies with implementation details and repository links |
| `/blog` | Blog index with technical articles |
| `/blog/:slug` | Individual blog article |
| `/about` | Background, skills and professional links |
| `/contact` | Contact form and profile links |
| `/services/ai` | AI and agentic systems |
| `/services/web` | Full-stack web development |
| `/services/infrastructure` | Deployment and infrastructure |

## Contact API

The contact form sends JSON to the Cloudflare Worker in `contact-backend/`. The Worker validates the request, enforces an origin allowlist and rate limit, escapes user-controlled values for HTML email, and sends the notification through Resend.

### Local Worker setup

```bash
cd contact-backend
npm ci
```

Copy `.dev.vars.example` to `.dev.vars` and add the Resend key:

```dotenv
RESEND_API_KEY=your_resend_api_key
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
REQUIRE_TURNSTILE=false
```

Run the Worker:

```bash
npm run dev
```

Turnstile support is included but remains disabled until a real widget is configured. To enable it, create a Cloudflare Turnstile widget for the production hostname, set `VITE_TURNSTILE_SITE_KEY` in the frontend build environment, add the corresponding Worker secret using `npx wrangler secret put TURNSTILE_SECRET_KEY`, then set `REQUIRE_TURNSTILE=true` in the Worker configuration. Deploy the Worker and frontend together. The Worker validates each token through Cloudflare Siteverify and checks the expected hostname and `contact` action. Do not enable the requirement until both keys are present. When enabled, a missing secret or unavailable Siteverify service fails closed.

In another terminal, set `VITE_CONTACT_API_URL=http://127.0.0.1:8787` in `portfolio/.env.local` and run the Vite dev server. The local Worker only accepts origins in its `ALLOWED_ORIGINS` list.

Run Worker tests and TypeScript checks with:

```bash
npm test -- --run
npx tsc --noEmit -p tsconfig.json
npx tsc --noEmit -p test/tsconfig.json
```

The Worker suite uses Cloudflare's current `@cloudflare/vitest-plugin` integration with Vitest 4.1.12. It replaces the retired `@cloudflare/vitest-pool-workers` package. See the [official migration guide](https://developers.cloudflare.com/workers/testing/vitest-integration/migration-guides/migrate-to-vitest-plugin/) for configuration details.

### Production secrets and deployment

Set the Resend API key as a Worker secret:

```bash
npx wrangler secret put RESEND_API_KEY
```

The production origin allowlist is configured in `contact-backend/wrangler.jsonc`. Review it before deployment and include only exact trusted site origins.

Deploy the Worker:

```bash
npx wrangler deploy
```

The Worker applies two Cloudflare Rate Limiting bindings: a 20-request-per-60-second per-IP abuse cap and a five-request-per-60-second cap for each IP-and-email pair. Each binding uses a distinct `namespace_id`; both IDs must be unique within your Cloudflare account, so replace the example identifiers if either conflicts with an existing binding. Cloudflare describes these counters as approximate and regional, so they are an abuse-control layer rather than a strict global quota.

The Origin allowlist constrains browser-origin requests. It is not authentication, because non-browser clients can forge an Origin header. Payload validation and rate limiting remain necessary.

## Analytics

### Cloudflare Web Analytics

Cloudflare Web Analytics is installed through the script in `index.html`. The site token is a public beacon identifier and is expected to appear in the page HTML. It is not an API secret.

To configure or verify the site:

1. Open **Cloudflare Dashboard → Analytics & Logs → Web Analytics**.
2. Select the hostname registered for this portfolio.
3. Confirm the manual JavaScript installation is active and that the hostname matches the production site.
4. Visit the deployed portfolio and navigate between routes. Allow time for events to appear in the dashboard.

The Vercel Content Security Policy in `vercel.json` permits the Cloudflare beacon script from `static.cloudflareinsights.com` and its analytics connection to `cloudflareinsights.com`. If Cloudflare changes its documented beacon endpoints, update the policy against the current [Cloudflare Web Analytics documentation](https://developers.cloudflare.com/web-analytics/).

Cloudflare Web Analytics provides aggregate page-view, visitor, referrer and performance metrics. It does not require the site to be proxied through Cloudflare. Do not add the beacon a second time through a tag manager or another component.

### Plausible Analytics

Plausible Analytics is disabled unless `VITE_PLAUSIBLE_DOMAIN` is set at frontend build time. Use the exact domain registered in your Plausible site settings. The script loads once from the application shell and supports client-side route changes. No analytics secret is exposed in the frontend. The privacy notice describes this conditional setup.

## Security headers

`vercel.json` applies a Content Security Policy and response headers for HSTS, Referrer Policy, content-type sniffing, framing, browser permissions and cross-origin opener isolation. The policy allows the Google Fonts, contact Worker, Cloudflare Turnstile, Cloudflare Web Analytics and optional Plausible resources used by this site. Review it whenever a new external script, font, image or API is added.

## DEV.to MCP server

The Vercel serverless endpoint at `/api/mcp` exposes an authenticated, stateless MCP server for the DEV.to account. It uses the official DEV.to REST API and the Streamable HTTP JSON-RPC transport. No MCP SDK or additional runtime dependency is required.

### Tools

- `devto_get_profile`: read the authenticated DEV.to profile.
- `devto_list_articles`: list all, published, or unpublished articles.
- `devto_get_article`: read an article belonging to the authenticated account.
- `devto_create_draft`: create an article with `published: false`.
- `devto_update_draft`: update an owned unpublished draft only.
- `devto_publish_article`: publish an owned draft only when the caller supplies `confirm_publish: true` and the exact phrase `PUBLISH <article_id>`.

There is no delete tool. The update tool rejects published articles. Draft creation never publishes implicitly.

### Vercel environment variables

Set both variables in **Vercel → Project → Settings → Environment Variables** for Production and Preview as needed:

| Variable | Purpose |
| --- | --- |
| `DEVTO_API_KEY` | Private DEV.to API key used only by the server |
| `MCP_ACCESS_TOKEN` | Long random bearer token required by MCP clients |

Generate a unique token locally, for example with `openssl rand -hex 32`. Do not commit either value, add a `VITE_` prefix, or paste the token into source files. Redeploy after setting the variables. The endpoint returns HTTP 503 until both credentials are configured and HTTP 401 for a missing or invalid bearer token.

### MCP endpoint

After deployment, the endpoint is:

```text
https://yash-malik.vercel.app/api/mcp
```

It accepts authenticated MCP JSON-RPC POST requests. The current endpoint uses a static bearer token for clients that support bearer-token authentication. It does not yet implement OAuth 2.1 authorization; ChatGPT custom connector availability and authentication requirements depend on the ChatGPT plan and connector support. A bearer token alone should not be treated as a completed ChatGPT connection.

### Security notes

- Keep `DEVTO_API_KEY` and `MCP_ACCESS_TOKEN` in Vercel server-side environment variables only.
- The MCP route compares bearer tokens using a constant-time comparison.
- DEV.to requests use a bounded timeout and never return the API key.
- Article changes are restricted to the authenticated account's own drafts.
- Publishing requires a separate explicit confirmation phrase.
- Do not expose this endpoint without setting a strong `MCP_ACCESS_TOKEN`.

## Vercel deployment

The frontend is a Vite single-page application. The `vercel.json` file rewrites nested browser-history routes to `index.html` so direct visits and refreshes reach React Router. In Vercel, configure:

| Setting | Value |
| --- | --- |
| Root Directory | `portfolio` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Deploy after confirming that the production domain matches the `ALLOWED_ORIGINS` value in the Worker configuration. The current contact form endpoint is configured in `src/pages/Contact.tsx`.

For a custom domain, update all of the following together:

1. `ALLOWED_ORIGINS` in `contact-backend/wrangler.jsonc`.
2. The canonical site URL and social image URL in `src/components/RouteMetadata.tsx` and `index.html`.
3. The canonical URLs in `public/sitemap.xml` and the sitemap reference in `public/robots.txt`.
4. The frontend contact endpoint only if the Worker hostname changes.

## SEO and accessibility

Route metadata updates the title, description, canonical URL, Open Graph values and Twitter card values for each page. `public/og-image.svg` provides the social preview graphic. `robots.txt` and `sitemap.xml` expose the public route set to crawlers.

This is a client-rendered single-page application. Page-specific metadata is updated on navigation after React loads; crawlers that do not execute JavaScript will initially see the static homepage metadata. Consider prerendering or server rendering if full per-route metadata is required for those crawlers.

The navigation supports keyboard dismissal, focus containment and focus return. A skip link and visible focus indicators are provided, and motion-heavy behavior is disabled when the user requests reduced motion. Unknown routes render a custom 404 page and receive a `noindex` robots directive. Run `npm run check:links` to check internal route references, sitemap paths, image alt attributes and unresolved placeholder markers.

## Automated security and quality checks

GitHub Actions runs the frontend and Worker dependency audits, internal-route and sitemap checks, lint, TypeScript/build checks, Worker tests and Playwright route/responsive-overflow/mobile-navigation/404 checks. CodeQL performs JavaScript/TypeScript source analysis. Dependabot checks both npm workspaces and GitHub Actions weekly. `npm run check:links` verifies route references, blog sitemap destinations, image alt attributes, safe new-tab links and unresolved placeholder markers. See [the security review record](../docs/security-review.md) for test results, production activation steps and checks that still require a live environment.

## Project content policy

Project descriptions are based on linked repository documentation and implementation. Evaluation results are only presented where the source project records them. Work in progress is described as such; repository presence is not presented as proof of production deployment or independent validation.
