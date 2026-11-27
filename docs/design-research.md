# Web design research — first pass

These are research references, not copied code or final design decisions. README and documented examples reviewed; no demos have been run or benchmarked.

| Reference | Lesson | Proposed use |
| --- | --- | --- |
| [8B creative agency template](https://github.com/8bsite/creative-agency-website-template) | Editorial wordmark, hairline separators, portfolio-first hierarchy | Original home page layout and case-study sequencing |
| [Codrops layout animations](https://github.com/codrops/ScrollBasedLayoutAnimations) | GSAP Flip and ScrollTrigger for changing image compositions | Selected work gallery transition |
| [Codrops typography](https://github.com/codrops/OnScrollTypographyAnimations) | Scroll-driven text reveals | One restrained headline reveal |
| [React Bits](https://github.com/DavidHDev/react-bits) | Composable motion, galleries and interactions | Prototype individual interactions only; check MIT + Commons Clause restrictions |
| [AstroWind](https://github.com/onwidget/astrowind) | Static site architecture, image optimization, metadata and sitemap | Learn technical structure; avoid template visuals |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Accessible primitives and ownership of component source | Forms and app interfaces |
| [Lenis](https://github.com/darkroomengineering/lenis) | Scroll synchronization | Optional; retain native scrolling if smoother and more accessible |

## Proposed direction

Build an original portfolio-first Astro website, CSS-first with selective motion. React only where needed. Preserve existing Phala Digital green/black identity; confirm exact brand assets and tokens before implementation. No invented client claims or stock template branding. Use verified work, with permission.

Homepage: distinctive typographic hero; selected projects; services; process; contact. Keep native navigation, mobile responsiveness and reduced-motion support. Case studies should articulate the problem, intervention and evidence of results where available.

## Acceptance criteria

- Mobile Lighthouse performance, accessibility and SEO targets >= 90, measured on production preview, not promised.
- No horizontal overflow at 360px; keyboard navigation and visible focus; reduced-motion fallback.
- Optimized local images, accurate page titles, descriptions, sitemap and social sharing metadata.
- Verify license and asset rights before incorporating any third-party code, fonts or artwork; retain required notices.
- No unnecessary dependencies, effects or fake testimonials.

Next: inspect live demos and source of shortlisted interactions, develop an original visual prototype, then test on mobile and desktop.
