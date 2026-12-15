# Automatic assessment enquiries

## Selected approach — Zoho Forms Free

The website keeps the React fields and review screen. The final action posts only the eight assessment fields plus Zoho’s three empty metadata inputs to the EU endpoint from the supplied HTML export. All enquiries start with an initial assessment. Zoho controls the response page. The email draft remains available as an alternative.

If Zoho fields change, compare the new HTML export with src/zoho.ts before release. Preserve the exact choice strings, repeated Checkbox keys and English dd-MMM-yyyy dates. No iframe, API key or build variable is needed.

Before publishing, verify that HTML submissions are enabled and the Zoho New Record notification targets info@visaadviseme.co.uk with the applicant’s email as Reply-To. Test an authorised dummy entry, confirmation page and inbox delivery. Check spam controls, privacy wording, access and retention. Zoho’s embedded CAPTCHA is unavailable with this export.

## Earlier alternative — custom backend

### Architecture

Keep GitHub for source control, Hostinger for registration and DNS, and Zoho for incoming mail. Use Cloudflare Pages for the site, a Pages Function for POST /api/assessment and Resend for one transactional message per enquiry. This preserves the review screen and avoids giving the website mailbox access.

- [GitHub Pages restrictions](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) make Pages a poor fit for a commercial intake site. [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/pricing/) share a free allowance of 100,000 requests per day with Workers.
- [Resend Free](https://resend.com/pricing) allows 100 emails per day and 3,000 per month. Use one verified sending subdomain. Confirm current limits and data handling terms before launch.
- [Cloudflare Email Sending](https://developers.cloudflare.com/email-service/get-started/send-emails/) is a free alternative for [verified recipients](https://developers.cloudflare.com/email-service/) if switching DNS to Cloudflare is acceptable. It is in beta and free sending excludes arbitrary client addresses.
- [Zoho Forms Free](https://help.zoho.com/portal/en/kb/forms/faqs-frequently-asked-questions/general/articles/what-are-the-benefits-that-i-can-enjoy-in-free-plan) offers 500 submissions monthly with required branding. Consider it if avoiding custom backend maintenance outweighs preserving the exact experience.

### Alternative rollout

1. Connect a Cloudflare Pages preview to the GitHub repository. Build with npm run build and publish dist. Test on the preview URL before switching traffic.
2. Verify a dedicated sender such as enquiries@notify.visaadviseme.co.uk using the DNS records Resend provides. Leave all existing Zoho MX, SPF, DKIM and DMARC records intact. Store a sending-only API key in server secrets, never in VITE variables.
3. Keep the form and review step. Submit structured answers to the same-origin function. Limit request size, enforce field lengths and allowed choices, validate email, reject header injection, verify a bot challenge server-side and rate-limit abuse. Generate the plain-text message server-side. Fix the recipient to info@visaadviseme.co.uk and set Reply-To to the validated client address. Keep personal details out of subjects and logs. Review provider retention and update the privacy notice before collecting real data.
4. Disable repeat clicks while pending and reuse a submission ID for retries. Show confirmation only after provider acceptance. On failure or quota exhaustion preserve answers and offer the current draft and copy fallback. Avoid a separate submissions database. Monitor delivery failures and quotas.
5. With approval, test sample enquiries through Zoho including replies, spam filtering, duplicates, invalid input, timeouts and quota failures. Verify mobile and desktop views. Check the current canonical domain and redirects before cutover.
6. [Attach www to Pages](https://developers.cloudflare.com/pages/configuration/custom-domains/) before changing its CNAME at Hostinger. Verify HTTPS and forwarding from the bare domain with paths preserved. If the bare domain must be hosted directly on Pages, plan a Cloudflare nameserver migration separately and verify all Zoho records first. Keep the previous DNS values and mailto build for rollback.
