# Anand Jewels

Responsive Angular website for Anand Jewels, using the supplied jewellery images and the Vedehi design artwork.

## Pages

- Home
- About Us
- Collection (Diamond, Polki and Gold)
- Diamond
- Polki
- Gold
- Feedback Form

The feedback form validates fields in the browser, but does not send data to a backend.

Run the API and Angular development server together:

```powershell
npm install
npm start
```

Open `http://localhost:4200/`. Angular proxies storefront API calls to the local Node server on port 3000, which fetches published content from the live CMS configured in `cms-public.json`. To use a local CMS instead, set `CMS_API_ORIGIN=http://127.0.0.1:4300` in `.env` and restart the development server.

## Production deployment

Build and run the Node server:

```powershell
npm run build
npm run start:production
```

Set `PORT` in the hosting environment. The Express server serves the Angular SSR build, storefront APIs and static assets from one origin. Set `NG_ALLOWED_HOSTS` to a comma-separated list of production hostnames when serving public domains. Angular hydrates the server-rendered HTML in the browser, which then loads live gold and silver rates.

For Vercel, deploy the repository with the build settings from `vercel.json`. The `npm run build:vercel` command packages the Angular SSR function and static assets using the Build Output API. The public CMS API defaults to the deployed origin in `cms-public.json`. Set `CMS_API_ORIGIN` only to override that origin. Browser requests use same-origin storefront routes. Uploaded images are served by the CMS.

Changing the local project does not deploy it to `anandjewels.com`.

## Live gold and silver rates

The backend fetches current rates from the Anand Jewels gold and silver feeds and serves them through `/api/live-rates/gold` and `/api/live-rates/silver`. This avoids browser CORS restrictions and keeps development and production behavior consistent.

## Build and tests

```powershell
npm run build
npm test -- --watch=false
```

Supplied Montserrat, Baskerville and Garamond font files are in `public/assets/fonts/`. Jewellery images are divided between the Diamond, Polki and Gold pages; showroom images appear only in the About timeline. Optimized linked-image previews are in `public/assets/links/`; the original high-resolution assets remain unchanged in the parent `Links/` folder.
