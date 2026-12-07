# For Joey

An iPhone-first love letter website with a 4-digit passcode screen, a sealed wax envelope animation, and textured letter paper. Built with zero build dependencies so it deploys straight to GitHub Pages and proxies cleanly behind a Cloudflare Worker on your custom domain.

## 1. Customize Your Letter & Passcode

Edit `site/config.js`:

- `passcode`: 4-digit code (default `"0520"`).
- `passcodeHint`: Shown after an incorrect attempt.
- `recipientName`, `senderName`, `dateLabel`, `greeting`, `paragraphs`, `closing`, `signature`: Your letter copy.

## 2. Preview Locally on Your iPhone

Run a local static server from the `site/` folder and open your Mac's LAN IP on your iPhone in Safari:

```bash
python3 -m http.server 8080 --directory site
```

## 3. Deploy to GitHub Pages

1. Create a new GitHub repository (for example, `joey-love-letter`) and push this folder to `main`.
2. In GitHub: **Settings -> Pages -> Build and deployment -> Source**, select **GitHub Actions**.
3. The workflow in `.github/workflows/deploy-pages.yml` will deploy `./site` automatically on every push to `main`.

## 4. Connect Your Cloudflare Worker + Custom Domain

1. Open `worker/wrangler.toml` and update:
   - `GITHUB_PAGES_ORIGIN` to `https://<your-github-username>.github.io`
   - `GITHUB_PAGES_BASE_PATH` to `/<your-repo-name>` (or `""` if using a root `username.github.io` repo)
   - Uncomment `routes` and set your custom domain (e.g. `letter.yourdomain.com/*`) and `zone_name`.
2. Make sure your custom domain has a proxied DNS record (orange cloud) in Cloudflare (e.g., an `AAAA` record pointing to `100::` if the domain is only served by the Worker).
3. Deploy the Worker:

```bash
cd worker
npx wrangler deploy
```
