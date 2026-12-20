# Executive Lakeside Villa

The website for a lakefront rental villa in the Gatineau Hills, Quebec. It is a
static site made of plain HTML, CSS and JavaScript, with no framework, no
package manager and no build step. Cloudflare Workers serves it.

Live: https://executivelakeside.ca

## Project layout

```
site/                 Everything in here is deployed, exactly as it is
  index.html          English page (the whole site is one long page)
  fr/index.html       French page
  404.html            "Page not found" page
  css/style.css       All styles, mobile first
  js/main.js          Header, menu, scroll reveals, photo lightbox, video
  img/                Resized WebP images, og-image.jpg (share preview)
  fonts/              Self-hosted Instrument Serif and Instrument Sans
  _headers            Security and cache headers (read by Cloudflare)
  robots.txt, sitemap.xml, favicon.svg
assets/               Original full-size photos (not deployed)
site-text.md          Text copied from the old Webflow site, for reference
wrangler.jsonc        Cloudflare config: serve ./site as static files
```

## Running it locally

Serve the `site` folder from its root. Opening `index.html` straight from disk
partly works, but the French page and the 404 page use paths that start with
`/`, which break without a server.

The quickest way, with Python:

```sh
python3 -m http.server 8000 -d site
# open http://localhost:8000
```

To match production more closely, use Wrangler. It applies `_headers` and
shows `404.html` for unknown paths, the same way Cloudflare does:

```sh
npx wrangler dev
# open http://localhost:8787
```

Check changes at phone width (about 390 px) as well as desktop. The layout
changes at 600, 900 and 1200 px.

## Making changes

### Text

Edit `site/index.html` directly. The French page is a separate, hand-translated
copy, so **make every content change in both `site/index.html` and
`site/fr/index.html`**. If the change affects facts such as rates, capacity,
contact details or address, also update:

- the JSON-LD block (`<script type="application/ld+json">`) in the `<head>` of
  both pages, which search engines read;
- the `<meta name="description">` and `og:` tags, if they mention the change.

### Styles and scripts

- `css/style.css` is written mobile first. The base rules are for phones, and
  `@media (min-width: …)` blocks add the tablet and desktop layouts. Colours
  and fonts are CSS variables at the top of the file.
- `js/main.js` is one small script with no dependencies. Every feature checks
  that its elements exist, so the same file works on every page.
- Elements with the class `rv` fade in as they scroll into view. Users who have
  turned on "reduce motion" see them without the animation.

### Photos

Keep the full-size original in `assets/`. Deploy resized WebP copies in
`site/img/`, named `<name>-<width>.webp`, at widths of 640, 1280 and 1920 px.
Skip any width larger than the original; make one copy at the original width
in its place. These are the settings the existing images use:

```sh
f=assets/kitchen-marble-island.jpg
n=$(basename "${f%.*}")
w=$(magick identify -format '%w' "$f")
for tw in 640 1280 1920; do
  [ "$tw" -gt "$w" ] && tw=$w
  magick "$f" -auto-orient -strip -resize "${tw}x" -quality 78 "site/img/$n-$tw.webp"
done
magick identify site/img/$n-*.webp   # note the heights for width/height attributes
```

Then reference the image with a `srcset` and include `width` and `height`.
Those two attributes stop the page jumping while images load. Copy an existing
`<img>` tag as a pattern.

**Photo grid and lightbox:** any link with `data-lb` opens in the lightbox.
Its `href` should point to the largest copy, and `data-caption` sets the
caption. The `g1`–`g9` classes place tiles in the desktop grid; adding a tenth
tile needs a new rule in `style.css`.

**Share preview image** (`img/og-image.jpg`, 1200×630):

```sh
magick assets/exterior-lakeside-dusk-autumn.jpg -resize 1200x630^ -gravity center \
  -extent 1200x630 -strip -quality 82 site/img/og-image.jpg
```

**Browser caching:** `_headers` tells browsers to cache images for 30 days. If
you replace a photo, **give the new file a new name** (and update the
references), or returning visitors may keep seeing the old one. CSS and JS are
cached for one day. **When you change `style.css`, update the `?v=` date** on its
`<link>` in `index.html`, `fr/index.html` and `404.html`. Otherwise returning
visitors get the new HTML with yesterday's styles. Do the same for `main.js`
(its `<script>` tags have no `?v=` yet; add one the first time it changes).

## Deploying

### Automatic (normal)

The Cloudflare Worker `executive-lakeside-villa` is connected to this GitHub
repository. **Every push to `master` deploys the site**, and the change is live
about a minute later.

```sh
git add -A
git commit -m "Describe the change"
git push
```

Pushes to any other branch build a preview version with its own URL, which is
listed in the Cloudflare dashboard and in the commit's status on GitHub. Use a
branch to show someone a change before it goes live.

Progress and logs: Cloudflare dashboard → **Workers & Pages →
executive-lakeside-villa → Deployments**.

In the dashboard (Worker → **Settings → Build**), the deploy command is
`npx wrangler deploy` and preview builds are turned on. No build command is
needed.

### Manual (from your computer)

```sh
npx wrangler login     # once, opens a browser
npx wrangler deploy
```

This uploads `site/` directly, whether or not it is committed. Use it only
when the Git deployment is unavailable, as the next push to `master` will
replace it.

### Rolling back

Dashboard → **Deployments**, choose an earlier version, then **Rollback**. Or
revert the commit and push.

## Changing the domain

The full site address is written into several files: canonical links, `hreflang`
links, `og:` share tags, JSON-LD, the sitemap and robots.txt. Social networks
and search engines need full addresses there, so they can't be relative paths.
After attaching a custom domain (Worker → **Settings → Domains & Routes → Add →
Custom domain**), replace the old address everywhere:

```sh
old='executivelakeside\.ca'   # the current address, dots escaped
new='www.example.ca'
grep -rlE "$old" site | xargs sed -i "s#$old#$new#g"
```

Also change the `routes` entry in `wrangler.jsonc`.

Then update the `Live:` link at the top of this file, and push.

## Notes

- `wrangler.jsonc`'s `name` must match the Worker's name in Cloudflare.
- `not_found_handling: "404-page"` serves `site/404.html` with a 404 status for
  any unknown path.
- The video in the "Purpose" section loads from YouTube (privacy-enhanced
  `youtube-nocookie.com`) only when a visitor presses play.
