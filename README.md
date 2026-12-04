# Phala Digital

Agency website for Phala Digital, an independent South African design and development studio. The site includes services and packages, an accessible moving project strip, three repository-backed case studies, a project enquiry form, and a privacy notice.

## Build and test

Requires Python 3 and Node.js 20+; no frontend dependencies or install step.

```sh
python3 build.py
python3 tests/site.py
node --test tests/enquiry.test.mjs
```

The default build is non-indexable. The contact page downloads a brief on the visitor's device and explicitly says that nothing is sent. Edit `projects.json` for projects, `config.json` for deployment options, socials and approved prices, and `build.py` for page content. Project title cards are original typographic identifiers, not official client logos or product screenshots.

## Launch checklist

1. Set the confirmed HTTPS origin in `config.json` (or set `PHALA_ORIGIN` during the build). The release build generates canonical URLs, a sitemap at `/sitemap.xml`, robots directives, an Open Graph image and Organization structured data. Search Console verification and sitemap submission happen after publishing, and do not guarantee indexing. See [Google Search Central](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
2. Confirm the public offer, business details, official social profiles, portfolio permissions and pricing. Until prices are approved, the site requests a quote. Set approved display prices in `config.json` using keys `starter-site`, `business-site`, and `custom-build`.
3. Confirm the approved enquiry inbox and domain sender. To enable live collection, provision a Cloudflare Turnstile widget restricted to the production hostname and a Resend account with a verified sender domain. Set `enquiryEndpoint` to `/api/enquiry` and `turnstileSiteKey` to the public widget key before building. Set Worker variables/secrets `PUBLIC_ORIGIN`, `ENQUIRY_TO`, `ENQUIRY_FROM`, `TURNSTILE_SECRET` and `RESEND_API_KEY` through the host. Never commit secrets. Deploy the Worker and `dist/` together using `wrangler.jsonc`; static-only hosting cannot deliver email. Configure host-level rate limits if available. Keep the application on the selected canonical domain.
4. Before collecting real data, confirm the final privacy notice, owner contact route, retention and deletion process and providers. This repository does not certify compliance. The Worker does not store enquiries in an application database; approved providers and the destination inbox may retain them.
5. Run an end-to-end test with dummy details through the real domain and confirm receipt in the approved inbox. Check keyboard/mobile layouts on the production host. Verify the domain property in Search Console and submit its sitemap. Avoid collecting real enquiries until the mailbox test and privacy review are complete.

The enquiry Worker rejects cross-origin requests, oversized/malformed input and unverified or wrong-host spam tokens. Email uses a fixed subject and plain-text body. Provider acceptance is reported separately from inbox receipt. Tests use mocked providers and do not send email.
