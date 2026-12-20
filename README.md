# nearby

## iPhone home-screen app

The page includes a PWA manifest, iPhone touch icon, and offline service worker.

To publish it:

1. Push this repository to GitHub.
2. In the repository's **Settings → Pages**, set **Source** to **Deploy from a branch**.
3. Choose the `main` branch and `/ (root)` folder, then save.
4. Open the resulting `https://<owner>.github.io/nearby/` URL in Safari.
5. Choose **Share → Add to Home Screen**.

GitHub Pages must use HTTPS. iPhone installed-app behavior requires the PWA to be served over HTTPS (localhost can be used for local testing).