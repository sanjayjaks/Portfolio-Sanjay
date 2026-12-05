# Sanjay Jakkani — Portfolio

AI creative technologist & video creator. Hand-coded in plain **HTML, CSS and JavaScript** — no framework, no build step.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | The page |
| `css/` | `tokens` (design tokens, base), `layout`, `components`, `responsive` |
| `js/` | One file per section; `main.js` starts them in order |
| `data/projects.js` | Site settings, showreel, projects, designs, build projects — **edit content here** |
| `data/experience.js` | Jobs, education, credibility numbers, testimonials |
| `api/contact.js` | Vercel serverless function behind the contact form |
| `assets/` | Résumé PDF, favicon, share image, touch icon |

## Run locally

Open `index.html` directly, or serve the folder (for example `npx serve .`). The contact form needs the `/api/contact` function, so it only sends when deployed (or with `vercel dev`); otherwise it offers an email/WhatsApp fallback.

## Contact form setup (Vercel)

Project → Settings → Environment Variables:

- `RESEND_API_KEY` — from [resend.com](https://resend.com)
- `CONTACT_TO_EMAIL` — where inquiries arrive
- `CONTACT_FROM_EMAIL` *(optional)* — a sender on a domain verified in Resend. Without it, Resend's test sender only delivers to the Resend account's own email.

## Before launch

- Set `SITE.showPlaceholders` to `false` in `data/projects.js` to hide "Coming soon" slots.
- Replace `assets/resume.pdf` with an up-to-date CV.
- Check `SITE.url` (also used in the canonical/OG tags in `index.html` and `sitemap.xml`).
