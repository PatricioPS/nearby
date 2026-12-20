# nearby

## Nearby

Nearby is a small PWA with a live missions map. The map uses browser location (only after the user taps **Use my location**), OpenStreetMap tiles, and nearby event listings from Ticketmaster Discovery API.

## Deploy

The app now needs a serverless API function, so deploy it to Vercel rather than GitHub Pages:

1. Import this repository into Vercel.
2. Create a Ticketmaster Developer account and obtain a Discovery API key.
3. In the Vercel project settings, add `TICKETMASTER_API_KEY` as an environment variable, then redeploy.
4. Open the deployed HTTPS URL. On iPhone, use Safari's **Share → Add to Home Screen**.

The key is read only by `/api/events` and must not be added to client-side code. For local development, run the project with Vercel CLI (`vercel dev`) and set the same environment variable locally.

The app sends the current coordinates to its events endpoint only after the user requests a search; results are not cached by the service worker or the API. Map tiles are provided by OpenStreetMap and include attribution.