# Infinite Warfare PC website

The site is built with Astro, TypeScript, and a small React search component. Astro generates static HTML for each page and guide; React only runs in the guide search. Published and updated article dates come from the article metadata and Git history.

## Run the site

Use Node.js and npm from this folder:

1. Run npm ci to install the pinned dependencies.
2. Run npm run dev to preview the site locally.
3. Open the local address printed by Astro.
4. Run npm run build to create the production site in dist/.

## Add a guide

Writers are encouraged to submit a complete, reader-ready guide in Markdown through [this page](https://infinitewarfarecommunity.com/write/). A maintainer reviews submissions and prepares accepted guides for the site. The content format, article template, and editorial checks are documented in WRITING.md.

## Search Console

After the site is deployed, add the https://infinitewarfarecommunity.com/ URL-prefix property in Google Search Console and verify ownership. Then submit https://infinitewarfarecommunity.com/sitemap.xml. The sitemap is generated from the public pages and published guides during each build.
