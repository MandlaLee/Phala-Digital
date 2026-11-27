# Web design research — first pass

These are research references, not copied code or final design decisions. README and documented examples reviewed; no demos have been run or benchmarked.

| Reference | Lesson | Proposed use |
| --- | --- | --- |
| [8B creative agency template](https://github.com/8bsite/creative-agency-website-template) | Editorial wordmark, hairline separators, portfolio-first hierarchy | Original homepage layout and pricing hierarchy |
| [Codrops layout animations](https://github.com/codrops/ScrollBasedLayoutAnimations) | GSAP Flip and ScrollTrigger for changing image compositions | Research only; not required on homepage |
| [Codrops typography](https://github.com/codrops/OnScrollTypographyAnimations) | Scroll-driven text reveals | One restrained headline reveal |
| [React Bits](https://github.com/DavidHDev/react-bits) | Composable motion, galleries and interactions | Prototype individual interactions only; check MIT + Commons Clause restrictions |
| [AstroWind](https://github.com/onwidget/astrowind) | Static site architecture, image optimization, metadata and sitemap | Learn technical structure; avoid template visuals |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Accessible primitives and ownership of component source | Forms and app interfaces |
| [Lenis](https://github.com/darkroomengineering/lenis) | Scroll synchronization | Optional; retain native scrolling if smoother and more accessible |

## Proposed direction

Build an original pricing-first Astro website, CSS-first with selective motion. React only where needed. Preserve existing Phala Digital green/black identity; confirm exact brand assets and tokens before implementation. No invented client claims or stock template branding. Use verified work, with permission.

Homepage: distinctive typographic hero; pricing packages; compact continuously moving logo band; concise process; FAQ; contact. No selected-work gallery or case-study section. Pricing is the primary conversion path.

### Pricing requirements

- Separate website, branding and application packages using accessible tabs or clearly labelled groups.
- Each package shows the price in ZAR, deliverables, limits, payment basis (once-off or recurring), exclusions and a clear enquiry CTA. Hosting and domain renewals must be transparent.
- Actual amounts and package terms require owner approval before publishing; custom application quotes must not imply a fixed scope.

### Logo band

- A single compact horizontal, seamless marquee of approved past-project logos, each linked to its verified live URL, with accessible labels and keyboard focus.
- Pause on hover and keyboard focus; provide a static or horizontally scrollable alternative for reduced-motion users. No invented logos, links or client relationships.
- Keep native navigation, mobile responsiveness and reduced-motion support.

## Acceptance criteria

- Mobile Lighthouse performance, accessibility and SEO targets >= 90, measured on production preview, not promised.
- No horizontal overflow at 360px; keyboard navigation and visible focus; reduced-motion fallback.
- Optimized local images, accurate page titles, descriptions, sitemap and social sharing metadata.
- Verify license and asset rights before incorporating any third-party code, fonts or artwork; retain required notices.
- No unnecessary dependencies, effects or fake testimonials.

Next: inspect live demos and source of shortlisted interactions, develop an original visual prototype, then test on mobile and desktop.
