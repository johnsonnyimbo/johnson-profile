# Johnson Nyimbo, Vol. 01: The Data Arc

My developer portfolio, styled like a shōnen manga. Plain HTML, CSS and JavaScript: no build step, no framework.

## What's in here
- `index.html`: the whole page
- `assets/css/site.css`: styles, both themes (manga paper and "domain expanded" dark)
- `assets/js/site.js`: interactions (theme wave, power-up cards, radar, slash transitions, speed lines, sound)
- `assets/js/data.js`: project details and power-up cards. Edit this file to update projects.
- `assets/js/signings.js`: the 38 football signings for the chart (from my transfer project)
- `assets/js/gsap.min.js`, `ScrollTrigger.min.js`: GSAP 3.12.5 animation library
- `assets/img/`: screenshots
- `vercel.json`: Vercel settings (clean URLs and caching)

## Run it locally
Double-click `index.html`, or for the closest match to Vercel run `npx serve .` in this folder.

## Deploy on Vercel
1. Push this folder to a GitHub repo (the files above must be at the top level of the repo).
2. On vercel.com: Add New → Project → Import the repo.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy.

Every push to GitHub redeploys the site automatically.

## Accessibility
- Respects "reduce motion": flashes, shakes, slashes and speed lines turn off.
- The menu has a Plain reading switch that turns every effect off.
- Sound is muted until switched on.
