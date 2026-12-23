# Becoming the Fawoles

A wedding website made with **plain HTML, CSS, and JavaScript**. It has no frontend framework, CDN, runtime package dependencies, or required build step. Photographs, fonts, icons, and the invitation are included locally.

## Open the website

Double-click **`public/index.html`** to open it in your browser. Navigation, the countdown, calendar downloads, and the photo lightbox work directly from disk.

For an optional local preview, use Node.js:

```sh
npm run dev
```

Open `http://127.0.0.1:4180`. This preview command uses only built-in Node.js modules; installing packages is unnecessary.

## Project structure

```text
becoming-the-fawoles/
├── public/                     # Website source; copied to dist/ during builds
│   ├── index.html              # Page markup and invitation content
│   ├── styles.css              # Typography, layouts, and animations
│   ├── script.js               # Countdown, navigation, calendar, and gallery
│   ├── wedding-config.js       # Wedding content and configuration
│   └── assets/                 # Photos, fonts, favicon, invitation, and licences
├── scripts/                    # Build and local preview tools
├── tests/                      # Playwright browser checks
├── archive/
│   ├── source-images/          # Original JPEG photographs
│   └── previous-implementation/ # Superseded framework source
├── package.json
├── package-lock.json
├── playwright.config.js
├── vercel.json                 # Vercel build and output settings
├── .vercelignore               # Files excluded from Vercel uploads
└── dist/                       # Generated deployment output; not committed
```

## Update wedding content

Edit `public/wedding-config.js` and refresh the page. The script applies these values to the HTML:

- Update `wedding.story.title` and `wedding.story.paragraphs` to edit the couple's story. The first two paragraphs introduce the story; the rest appear under "Read our full story". Keep the matching story content in `public/index.html` in sync for visitors browsing without JavaScript.
- Edit `wedding.registry.items` to update the 28 gifts. Each item has `name`, `category`, a local `image`, and `imageAlt`. Seller options also have `store`, `url`, numeric `price`, `currency`, and `priceCheckedAt`. Omit `price` to display no price and leave `url` empty to link to the family contacts. Optional fields include `priceMax` for a range, `priceNote`, `availability: "out-of-stock"`, and `enquire` for a family contact link. Run `npm run sync-registry` after editing to update the matching HTML and gift count for visitors without JavaScript.
- Edit `wedding.registry.cashGifts` to update the cash-gift bank, account name, account number (stored as a string), and message. Run `npm run sync-registry` to keep the displayed details in sync, including for visitors without JavaScript. The copy button copies only the account number; if clipboard access is unavailable, it selects the number for manual copying.
- The 27 seller options have photographs and prices checked on 20 December 2026, except gift 16, updated on 22 December 2026 to the Hisense 529L RC-71WSI fridge with dispenser from Fouani, listed at ₦840,000. The list also includes a 2011 Hyundai Elantra with a reference photograph and no displayed price; guests can contact the family about this gift. The approved used eight-seat L-shaped sofa is ₦400,000 from an Abuja seller on Umoja (delivery extra). Gift 28 is an Aeon 1.5HP inverter air conditioner with installation kit, listed at ₦309,800 on Jumia. The original Temu spice link sold labels without jars, so the requested replacement is a 12-piece Jumia jar set. Original links and photo/price sources are recorded in `public/assets/images/registry/sources.json`. The toaster is marked out of stock; its price is the last listed amount. Promotional prices and ranges are labelled, and delivery and applicable taxes are extra.
- Guests are asked to coordinate gifts and delivery with the family representatives. This static list does not track reservations or purchases, and prices do not update automatically. Recheck the seller pages and update the amounts and check date when necessary.
- Optionally set `wedding.registry.url` to an external HTTPS registry URL to point the introduction button there instead of the on-page list.
- Populate `wedding.programme` with the exact confirmed order. Each entry accepts `title`, plus optional `time`, `description`, and `participant`.
- Set `wedding.reception` when confirmed.
- Set `wedding.hashtag` if supplied.
- Update `wedding.gallery` to change or add photographs.

The gift registry contains the couple's supplied wishlist, photographs, and dated seller prices. Final prices and availability should be confirmed with each seller. The order of service shows **coming soon** until details are supplied. The countdown targets the church wedding on 23 January 2027 at 10:00 AM WAT. Both ceremony calendar files use the invitation's start times; no end time is invented.

The original JPEG files are preserved in `archive/source-images/`. Optimised copies are in `public/assets/images/`.

The superseded framework source is retained in `archive/previous-implementation/` for reference and is excluded from the website build.

## Deploy to Vercel

Import this repository as a new Vercel project and keep **Root Directory** at the repository root (`.`). Do not select `public/`, `dist/`, or the archived implementation as the project root.

The root `vercel.json` supplies these settings:

| Setting | Value |
| --- | --- |
| Framework Preset | Other (`framework: null`) |
| Install Command | `npm ci --omit=dev` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

These are supported [Vercel project configuration settings](https://vercel.com/docs/project-configuration/vercel-json). No environment variables are required. Deployment skips the browser-testing dependencies because the build uses only built-in Node.js modules.

The build copies the contents of `public/` into a clean `dist/` folder. Only `dist/` is published; Vercel serves the HTML, CSS, JavaScript, and assets directly. The Node.js preview server is for local use.

The `.vercelignore` file excludes archived source, original photographs, tests, and local artifacts from uploads, following [Vercel's exclusion rules](https://vercel.com/docs/deployments/vercel-ignore).

To check the deployment output locally:

```sh
npm run build
npm run preview
```

Open `http://127.0.0.1:4181`. You can also upload the contents of `dist/` to another static host. Relative paths support deployment in a subfolder.

Before publishing, set the final absolute social image URL in the Open Graph and Twitter metadata in `public/index.html`, and add your public canonical URL.

## Development checks

Only browser testing uses development packages:

```sh
npm ci
npx playwright install chromium
npm test
```

Checks cover countdown boundaries, calendar times, registry links and category filters, the gift list without JavaScript, registry configuration, navigation, downloads, mobile dialogs, all eight photographs, accessibility, six screen widths, and opening `public/index.html` directly without a server. The development server listens only on localhost.
