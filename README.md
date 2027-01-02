# Visa Advise Me

A local design preview for a UK visa guidance landing page.

## Run locally

Use Node.js 22.21 or later with npm.

```sh
npm ci
npm run dev
npm run build
npm run preview
npm run check:ssg
npm run check:editorial
```

Open the URL printed by Vite. The build runs TypeScript checks, compiles the browser and server render entries, and pre-renders the registered routes to static HTML in `dist/`. The server render bundle stays under `node_modules/.vite-ssg/`. During local development the homepage still uses the normal Vite development server.

The existing homepage is generated as `dist/index.html` and React hydrates it with the serialized page data. `src/entry-server.tsx` registers the build-time routes and `src/site-page.tsx` selects their shared React view. Blog and resource listings, category and pagination routes, and published article detail routes generate nested `index.html` files. `npm run check:ssg` verifies route safety, nested asset paths and serialized page data.

The editorial content layer is in `src/editorial/` and `src/sanity/`. `npm run check:editorial` tests the mapping and batching with fictional local data, then makes read-only queries to the public Sanity dataset. To regenerate the Sanity query result types after changing schemas or queries, run `npm --prefix studio run typegen`. Run `npm run check:listings` to verify listing and detail pages using fictional local data. After a relative production build, `npm run check:listings -- --preview` prepares fixture pages outside `dist/`. Serve them with `npm run preview -- --outDir node_modules/.listing-preview --port 4174`. See [SANITY.md](SANITY.md) for details.

## Configure enquiries and footer links

Copy `.env.example` to `.env.local` to override the email address or set a phone number, privacy policy URL or terms URL, then restart Vite or rebuild. These settings are public browser configuration. The primary navigation links to homepage sections, Visa Guides and Resources. Blog is accessible from Resources and the site footer. The homepage services, Resources landing page and site footer link to the guides at `/resources/uk-visitor-visa/`, `/resources/uk-student-visa/` and `/resources/uk-spouse-visa/`. The service enquiry links include the service name in the WhatsApp enquiry or email subject.

The visa guides offer launch updates for the free eligibility assessment and document checker. By default, visitors can send a prefilled signup request to the contact inbox, where requests can be collected for the launch. To use a hosted email signup form, set `VITE_VISA_LAUNCH_SIGNUP_URL` locally or the `VISA_LAUNCH_SIGNUP_URL` repository variable for GitHub Pages. Use the public signup URL for a form dedicated to these launch updates.

## Before publishing

- Confirm the trading name and approve matching artwork. The supplied logo says “Visa Advice Me”, while the brief says “Visa Advise Me”.
- Verify the organisation’s authorisation and permitted service scope, including how it handles prior refusals, and approve any required disclosure. [IAA adviser registration guidance](https://www.gov.uk/government/publications/iaa-adviser-registration-explained/iaa-adviser-registration-explained)
- Set verified contact details, approve the privacy policy and terms, and either configure the social link or remove its placeholder.
- Search indexing was approved for the production deployment. Local preview builds retain `noindex`.

See [design decisions](DESIGN.md) and the [work log](WORKLOG.md).

See the [product roadmap](PRODUCT-ROADMAP.md) for the customer journey and planned visa tools, and the [customer portal implementation plan](CUSTOMER-PORTAL.md) for technical milestones.

## Search metadata and indexing

Every generated page receives its own title, description, canonical URL, social sharing metadata and applicable JSON-LD structured data. Article SEO fields come from Sanity with content fallbacks. Category and pagination pages have their own URLs. `dist/sitemap.xml` is generated from the static route registry, and `dist/robots.txt` allows crawling so search engines can read the preview `noindex` tag. The `--indexable` release option enables indexing and adds the sitemap URL to `robots.txt`.

The canonical website is `https://visaadviseme.co.uk/`. If the canonical deployment changes, set the build process environment variable `SITE_URL` to the new absolute HTTPS website URL, including any deployment subpath. The canonical URL is independent of Vite's asset base.

## GitHub Pages

The GitHub Actions workflow builds and deploys the site when main is updated or when the workflow is run manually. Select GitHub Actions as the repository Pages source. The workflow uses `npm run build -- --base=./ --indexable` to generate relative asset paths, allow search indexing and advertise the sitemap. The default local build uses the root path and retains preview indexing controls. Only `dist/` is deployed.
