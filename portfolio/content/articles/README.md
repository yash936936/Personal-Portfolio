# Research and engineering articles

Each article is an MDX file named after its route slug. Register it in `index.json` to expose its title, category, excerpt, reading time, tags and related work.

New entries should default to `published: false`. Set `published: true` only after the article has been reviewed. Unpublished entries are excluded from the public listing, article routes, RSS feed and sitemap.

MDX supports GitHub-flavoured Markdown, fenced code blocks, tables, inline and display math, and imported React components. Use the `Diagram` component for Mermaid diagrams:

```mdx
import { Diagram } from "../../src/components/blog/Diagram";

<Diagram chart="flowchart TD; A[Input] --> B[Process] --> C[Output]" />
```

Run `npm run generate:editorial` after changing publication metadata. The build runs this step automatically.
