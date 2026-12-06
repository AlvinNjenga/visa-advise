# Visa Advise Us

A local design preview for a UK visa guidance landing page.

## Run locally

Use Node.js 22.12 or later with npm.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Open the URL printed by Vite. The build runs TypeScript checks and writes the static site to `dist/`.

## Configure enquiries and footer links

Copy `.env.example` to `.env.local`, set the approved email address and any applicable phone, policy, terms and LinkedIn URLs, then restart Vite or rebuild. These settings are public browser configuration. The primary navigation and service buttons lead to the contact section. Once an email is configured, the enquiry button opens an email draft in the visitor’s mail client, with the service name in the subject when selected.

## Before publishing

- Confirm the trading name and approve matching artwork. The supplied logo says “Visa Advice Me”, while the brief says “Visa Advise Us”.
- Verify the organisation’s authorisation and permitted service scope, including how it handles prior refusals, and approve any required disclosure. [IAA adviser registration guidance](https://www.gov.uk/government/publications/iaa-adviser-registration-explained/iaa-adviser-registration-explained)
- Set verified contact details, approve the privacy policy and terms, and either configure the social link or remove its placeholder.
- Review the copy, then remove the preview’s `noindex` directive and rebuild for release.

See [design decisions](DESIGN.md) and the [work log](WORKLOG.md).

## GitHub Pages

The GitHub Actions workflow builds and deploys the site when main is updated or when the workflow is run manually. Select GitHub Actions as the repository Pages source. The workflow builds for the /visa-advise/ subpath. The default local build uses the root path.
