# Vox Volta website

Static site for voxvolta.com (Vox Volta · Lifecycle Marketing), served by a Cloudflare Worker.

**Deploys automatically:** every commit to `main` is built and published by Cloudflare (Workers Builds). No more manual uploads.

## Files
- `index.html`: homepage (case study carousel lives in `#work`)
- `case-studies.html`: Teddy Baldassarre case studies
- `systems.html`: marketing + sales systems page
- `quiz.html`, `checklist.html`: the two self-assessment versions (A/B split on the homepage; force one with `?v=quiz` or `?v=checklist`)
- `styles.css`, `main.js`: all styling and behavior
- `assets/`: logos and photos

## Adding Teddy's logo and photos
- Drop the logo in `assets/` as `teddy-logo.png` (dark version, for light backgrounds) and `teddy-logo-white.png` (for the dark case-study hero). Until they exist, the site shows the name in text.
- Watch art is drawn in code. To use real product photos instead, add them to `assets/` and ask Claude to swap them in.

## Before launch
- Paste the GA4 snippet and HubSpot tracking code into the `<head>` of each page
- Paste the HubSpot Meetings embed into `#meetings` on index.html
- Add `HUBSPOT_PORTAL_ID` and `HUBSPOT_FORM_ID` in `main.js` CONFIG
- Add Teddy's testimonial where the TESTIMONIAL comments are
