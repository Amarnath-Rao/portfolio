# Explore Me!

A static, interactive portfolio that opens with the jet already flying through a snowy mountain scene above animated waves. Profile details and mission content come from [`data.json`](./data.json).

## Run locally

From this folder, start a local web server:

```sh
python3 -m http.server --bind 127.0.0.1 8000
```

Open <http://127.0.0.1:8000> and keep the server running while you use the site. Stop it with `Ctrl+C`. Use a local server rather than opening `index.html` directly; browsers restrict the page's `data.json` request on `file://` URLs.

## Controls

- `←` / `→` or `A` / `D`: move left and right.
- `↑` / `↓`: climb and dive.
- Select a glowing marker or mission card to open that section. Press `Esc` or use the close button to return to flight.
- Flight, snowfall, and water animation start automatically.

## Publish with GitHub Pages

This site has no build step or dependencies. The `.nojekyll` file keeps GitHub Pages publishing it as static files. Its HTML, CSS, JavaScript, JSON, and logo use relative paths, so the same files work at a GitHub Pages project URL. GitHub documents branch publishing in [Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

1. Create an empty repository on GitHub. Keep `index.html`, `data.json`, `style.css`, `flight.css`, `script.js`, and `jet-logo.svg` at its root.
2. From this folder, initialize and push the site (replace the repository URL):

   ```sh
   git init -b main
   git add .
   git commit -m "Add Explore Me portfolio"
   git remote add origin https://github.com/YOUR-USERNAME/REPOSITORY.git
   git push -u origin main
   ```

   If this folder is already connected to a GitHub repository, commit and push to its existing `main` branch instead.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.
6. After GitHub finishes deploying, open the URL shown on the Pages settings screen. It usually looks like `https://YOUR-USERNAME.github.io/REPOSITORY/`.

Each push to the selected branch republishes the site. The profile JSON is public with the site, so only put information here that you want visitors to see. Replace the sample social and project links before sharing.

## Update the portfolio

Edit `data.json` to change the name, callsign, role, headline, location, email, social links, about text, skills, projects, experience, and mission cards. Add an optional `resumeUrl` field to point the About and Contact resume links at your resume; until then, both use `https://google.com`. Keep it valid JSON: use double quotes and commas between fields. The browser fetches it without caching, so a normal refresh loads the latest profile.
