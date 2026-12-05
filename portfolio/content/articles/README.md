# Research and engineering articles

Each article is an MDX file named after its route slug. Register it in `index.json` to expose its title, category, excerpt, reading time, tags and related work.

New entries should default to `published: false`. Set `published: true` only after the article has been reviewed. Unpublished entries are excluded from the public listing, article routes, RSS feed and sitemap.

## Editorial structure

Write for a technical reader who may know the domain but does not know this implementation. A useful article usually follows this progression:

1. **Opening hook:** introduce a specific tension, surprising result, or concrete scenario. Avoid generic claims such as "AI is evolving rapidly".
2. **Context:** explain why the problem matters and what goes wrong if it remains unsolved.
3. **Knowledge gap:** identify what existing approaches do not answer.
4. **Technical explanation:** introduce concepts through an example, then explain the mechanism.
5. **Implementation:** connect the design to the actual code and architecture.
6. **Evidence:** report tests, measurements, and failure cases with their setup and limits.
7. **Takeaway:** state what the evidence supports without claiming more than it shows.

Use active voice and short paragraphs. Introduce one unfamiliar concept at a time. Explain an analogy's limits. Put code after the problem and mechanism it illustrates. Use section endings to introduce the next engineering question, not to repeat the section summary.

Do not invent benchmark results, user stories, production usage, or capabilities. Separate synthetic test evidence from real-world validation. If an evaluation has known weaknesses, state them beside the result.

## MDX and diagrams

MDX supports GitHub-flavoured Markdown, fenced code blocks, tables, inline and display math, and imported React components. Use the `Diagram` component for Mermaid diagrams when a visual explains architecture, data flow, or sequence better than prose:

```mdx
import { Diagram } from "../../src/components/blog/Diagram";

<Diagram chart="flowchart TD; A[Input] --> B[Process] --> C[Output]" title="Processing flow" />
```

Keep diagrams focused on one question. Name the important stages and show decision points. The surrounding text must still explain the diagram and remain understandable if rendering fails.

The article layout builds its table of contents from second-level headings. Give headings specific names that describe the section's actual question or purpose.

## External publishing

The approved platform plan is documented in [Technical Blog Publishing Workflow v1.1](../../../docs/technical-blog-publishing-workflow.md). DEV.to is the primary host, Hashnode is secondary, and LinkedIn is distribution only. External platforms remain the sources of truth; the portfolio's first integration phase displays normalized metadata and links to original articles. Human approval is required before publication.

Run `npm run generate:editorial` after changing local publication metadata. The build runs this step automatically.
