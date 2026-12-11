---
lang: en
title: "Verify Astro Pages routes and search in the release artifact"
desc: "Use this bilingual Astro and Pagefind site as a checklist for the actual dist folder sent to GitHub Pages."
category: "Site Maintenance"
tech: ["Astro", "GitHub Actions", "Pagefind"]
archiveDate: 2026-03-08
---

A route working on the dev server does not guarantee its HTML reaches GitHub Pages. With a bilingual site, verify the root, language routes, article pages, and search assets inside the static build.

## Check the artifact after indexing

This site runs Astro checks, builds the static output, and generates Pagefind indexes. These commands verify that the root, note index, and search entry exist before uploading.

```sh
npm ci
npm run build
test -s dist/index.html
test -s dist/zh/blog/index.html
test -s dist/pagefind/pagefind-entry.json
```

Publish that same dist directory. If build and deploy run in separate jobs, the deploy job should consume the build artifact. Assets can start at / on an account’s root site. For a repository subpath, verify the configured base, images, and search resource requests together.

## Preview the generated site

Open the root directly, switch to English and back, and open an article. Check browser history and that search returns a published article in the correct locale. Request a draft URL directly to confirm it has no generated page.

## Verify the live host after deployment

A successful run confirms the jobs completed. Request the home page and a changed route on the live domain, and validate the title and search assets. If old content remains for a short time, compare the deployed commit with the live response before attributing it to browser cache, CDN cache, or deployment.

[Astro deploy to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)
