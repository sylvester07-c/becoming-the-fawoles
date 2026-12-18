# Becoming the Fawoles

A wedding website made with **plain HTML, CSS, and JavaScript**. It has no frontend framework, CDN, runtime package dependencies, or required build step. Photographs, fonts, icons, and the invitation are included locally.

## Open the website

Double-click **`index.html`** to open it in your browser. Navigation, the countdown, calendar downloads, and the photo lightbox work directly from disk.

For an optional local preview, use Node.js:

```sh
npm run dev
```

Open `http://127.0.0.1:4180`. This preview command uses only built-in Node.js modules; installing packages is unnecessary.

## Files

- `index.html`: the complete page markup and invitation content.
- `styles.css`: typography, responsive layouts, decorative elements, and CSS animations.
- `script.js`: the live countdown, navigation, calendar downloads, gallery, lightbox, and scroll animations.
- `wedding-config.js`: central wedding content, registry URL, programme, contact details, and photo list.
- `assets/`: local WebP photographs, fonts, social image, favicon, invitation PDF, and asset licences.

## Update wedding content

Edit `wedding-config.js` and refresh the page. The script applies these values to the HTML:

- Set `wedding.registry.url` to the external HTTPS registry URL. Its button becomes a working link that opens in a new tab.
- Populate `wedding.programme` with the exact confirmed order. Each entry accepts `title`, plus optional `time`, `description`, and `participant`.
- Set `wedding.reception` when confirmed.
- Set `wedding.hashtag` if supplied.
- Update `wedding.gallery` to change or add photographs.

The registry and order of service show **coming soon** until details are supplied. The countdown targets the church wedding on 23 January 2027 at 10:00 AM WAT. Both ceremony calendar files use the invitation's start times; no end time is invented.

The original JPEG files remain untouched in the project root. Optimised copies are in `assets/images/`.

The superseded framework source is retained in `archive/previous-implementation/` for reference and is excluded from the website build.

## Publish

Upload `index.html`, `styles.css`, `script.js`, `wedding-config.js`, and the entire `assets/` folder to a static website host. Relative paths also support deployment in a subfolder.

The optional command `npm run build` simply copies these files into `dist/`; it does not compile code. `npm run preview` serves that folder on port 4181.

Before publishing, set the final absolute social image URL in the Open Graph and Twitter metadata in `index.html`, and add your public canonical URL.

## Development checks

Only browser testing uses development packages:

```sh
npm install
npx playwright install chromium
npm test
```

Checks cover countdown boundaries, calendar times, registry configuration, navigation, downloads, mobile dialogs, all nine photographs, accessibility, six screen widths, and opening `index.html` directly without a server. The development server listens only on localhost.
