# Phala Digital

[Live website](https://mandlalee.github.io/Phala-Digital/). The site is plain HTML, CSS and vanilla JavaScript. There is no build step, backend or paid service.

- `index.html`: offers, approved pricing, portfolio, contact and privacy.
- `script.js`: prefills an enquiry draft for WhatsApp or email. Nothing is sent by the site. Direct contact links work without JavaScript.
- `public/assets/`: styles, brand assets and original Chromium portfolio captures. Desktop screenshots are 1440 × 900; mobile screenshots are 390 × 844.
- `sitemap.xml`: canonical public page. Keep paths relative in HTML so assets work under `/Phala-Digital/`.

## Preview & deploy

Serve the repository root with any local static server and open `index.html`. GitHub Pages publishes `main`; `.nojekyll` serves the static files without processing. Watch the built-in Pages deployment and verify the live content after every release. Do not add a second deployment workflow or regenerate screenshots on every push.

## Check a release

Open the deployed site on mobile and desktop, verify the three portfolio previews, and check all service selections, both draft destinations and both direct links. When prices change, update the package cards, their direct WhatsApp draft links, enquiry options and pricing tests together. Stop at the draft when testing; never send test messages without permission. The optional `tests/site.cjs` browser check uses Playwright and Chromium as development tools, not site dependencies: `node tests/site.cjs https://mandlalee.github.io/Phala-Digital/`. Omit the URL to start a local preview for the test. Set `CHROMIUM_PATH` to use an installed system browser instead of Playwright’s bundled Chromium.
