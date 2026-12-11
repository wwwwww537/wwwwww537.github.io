---
lang: en
title: "Render an Astro bilingual homepage at the root"
desc: "A note on reusable page content, language switching, and compatibility routes in this site."
category: "Site Maintenance"
tech: ["Astro", "Static Sites", "i18n"]
archiveDate: 2026-02-24
---

Render the Chinese home directly at the root and keep English at /en/. Both routes share one component, with search pointing to the canonical homepage.

This site used to redirect from the root to /zh/. It now serves the Chinese home page at the root, while English remains at /en/.

## Separate routes from the page component

The root route src/pages/index.astro renders PortfolioHome with lang="zh". The language routes are statically generated and reuse that component. Project and note pages still use the language prefix.

| URL | Page |
| --- | --- |
| / | Chinese home |
| /en/ | English home |
| /zh/ | Legacy Chinese entry with a canonical URL of / |
| /zh/blog/ | Chinese note index |

## Update navigation and indexing together

The Chinese Home link and the English home’s Chinese language switch both take visitors to the root. An article’s language switch keeps its equivalent article. The legacy route remains readable, and Pagefind indexes the root as the Chinese home to avoid duplicate results.

## Check the static build

Serve the production output. Confirm the first response to the root request contains the home page HTML, then verify language switching, browser history, and legacy URLs. Test the entry on the deployed host too, since route behavior can differ from local development.

Reference: [Astro routing](https://docs.astro.build/en/guides/routing/)
