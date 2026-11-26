# Alek Jałtuszyk Website

Personal site, app directory, and the public web surface — landing, support and
legal pages — for each app listed in `src/config/routes.ts` (`appDirectory`).

## What lives here

- personal homepage (`/`) and the `/apps` directory
- one mini-site per app under `/apps/<App>/`, with its support page, privacy
  policy, terms and, where the app reads one, a legal manifest
- general website support, privacy policy, terms, and legal hub
- temporary root `legal-manifest.json` compatibility surface for PlanKept app migration
- a `404` page, and the discovery files (`sitemap.xml`, `robots.txt`, `llms.txt`)
- GitHub Pages deployment on `main`

## Canonical repos

- Personal website repo: `/Users/alekj/Documents/GitHub/alekjaltuszyk-website`
- PlanKept app repo: `/Users/alekj/Documents/GitHub/plan enforcer`
- Voice of Self website/legal surface: this repo under `/apps/VoiceOfSelf/`
- Voice of Self app repo: `/Users/alekj/Documents/GitHub/closure-app`
- OverLit app repo: `/Users/alekj/Documents/GitHub/OverLit-app`
- Take Me Somewhere app repo: `/Users/alekj/Documents/GitHub/TakeMeSomewhere`

## Local commands

```bash
npm install
npm run dev
python3 open_local_site.py
npm run check
npm run build
```

## Deployment

GitHub Pages deploys from `.github/workflows/deploy.yml` on pushes to `main`.
Run `npm run check` and `npm run build` before shipping; see `LOCAL_PREVIEW.md`
for previewing locally.

The workflow currently defaults to:

- `PUBLIC_SITE_ORIGIN=https://alekjaltuszyk.xyz`
- `PUBLIC_SITE_BASE_PATH=/`
