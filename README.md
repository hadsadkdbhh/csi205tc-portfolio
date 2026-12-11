# Xinchi Wang — public project portfolio

A dependency-free, responsive GitHub Pages site for `hadsadkdbhh/csi205tc-portfolio`. The home page introduces public projects and the CSI205TC networking and distributed computing context.

## Files

- `index.html`: complete accessible page, including three static repository entries for use without JavaScript.
- `style.css`: responsive light editorial design, with mobile layouts and reduced-motion support.
- `script.js`: search, category filters, empty state, and an optional public GitHub repository refresh.

Serve this directory with any static HTTP server, or publish its contents to the existing GitHub Pages source. There is no build step, dependency installation, remote font, analytics service, authentication secret, or scheduled workflow.

## Content and provenance

The initial three projects were checked against the public GitHub API and public repository documentation on 11 December 2026:

- https://github.com/hadsadkdbhh/evigraph-rag
- https://github.com/hadsadkdbhh/XIPU-MCP-Windows
- https://github.com/hadsadkdbhh/csi205tc-portfolio

XIPU MCP for Windows is described as a **Windows port**, with attribution to https://github.com/xyx-chn/XIPU-MCP. EviGraph-RAG is described as an experimental research prototype; no benchmark scores or publication outcomes are claimed. The hero and feature graphics are conceptual illustrations, not screenshots or experiment results.

Only public repositories are displayed. The site does not include a student ID, contact details, credentials, private project names, coursework code, or coursework experiment results. The name and high-level course introduction are intentionally public.

## Refresh behaviour

The initial site makes no GitHub API request. Visitors may select **Refresh from GitHub** to read the unauthenticated public repositories endpoint for `hadsadkdbhh`, paginated at 100 entries per page. A complete response replaces the directory in memory; failure, rate limiting, timeout, or an incomplete listing preserves the previous directory. Requests omit credentials and referer information and do not persist returned metadata.

Only public records owned by the expected account, with HTTPS `github.com` repository URLs, are accepted. Repository text is rendered through `textContent`; it is never inserted as HTML. New public repositories appear under **Other**, while the three manually curated projects retain reviewed category labels and summaries. Search covers names, descriptions, languages and topics. Repository totals reflect the loaded public directory, not the account's private work.

To edit a curated description, update both the static entry in `index.html` and its matching entry in `script.js`. The selected-work summaries are edited separately in `index.html`.

## Coursework evidence

This is a later website update. Earlier coursework screenshots and captured network observations describe the website at their original capture time and must not be represented as screenshots or measurements of this revision.
