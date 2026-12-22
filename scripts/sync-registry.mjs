// Keep the gift list available when JavaScript is disabled.
import { readFile, writeFile } from "node:fs/promises";
import "../public/wedding-config.js";
import "../public/script.js";

const { getRegistryUrl, formatRegistryPrice } = globalThis.WEDDING_UTILS;
const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const cash = globalThis.WEDDING_CONFIG.registry.cashGifts;
const cashMarkup = cash?.bank && cash?.accountName && cash?.accountNumber ? `
        <section class="container cash-gifts" id="cash-gifts" aria-labelledby="cash-gifts-title">
          <div>
            <p class="eyebrow">Another way to give</p>
            <h3 id="cash-gifts-title">Cash gifts, <em>with love.</em></h3>
            <p class="cash-gifts-message">${escape(cash.message || "")}</p>
          </div>
          <div class="cash-account">
            <dl>
              <div>
                <dt>Bank</dt>
                <dd class="cash-bank">${escape(cash.bank)}</dd>
              </div>
              <div>
                <dt>Account name</dt>
                <dd class="cash-account-name">${escape(cash.accountName)}</dd>
              </div>
            </dl>
            <label for="cash-account-number">Account number</label>
            <input id="cash-account-number" type="text" value="${escape(cash.accountNumber)}" readonly spellcheck="false" />
            <button type="button" class="button button-plum cash-copy-button" hidden>Copy account number</button>
            <p class="cash-copy-status" role="status" aria-live="polite"></p>
          </div>
        </section>
        ` : "\n        ";
const cards = globalThis.WEDDING_CONFIG.registry.items.map((item, index) => {
  const url = getRegistryUrl(item.url);
  const image = item.image
    ? `<img src="${escape(item.image)}" alt="${escape(item.imageAlt || item.name)}" width="680" height="680" loading="lazy" decoding="async" />`
    : "";
  const badge = item.availability === "out-of-stock" ? '<span class="registry-availability">Currently out of stock</span>' : "";
  const formattedPrice = formatRegistryPrice(item);
  const price = formattedPrice ? `<p class="registry-price">${escape(formattedPrice)}</p>` : "";
  const note = item.priceNote ? `<p class="registry-price-note">${escape(item.priceNote)}</p>` : "";
  const action = url
    ? `<a class="registry-product-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="View on ${escape(item.store)}: ${escape(item.name)} (opens in a new tab)">View on ${escape(item.store)} <span aria-hidden="true">↗</span></a>`
    : `<p class="registry-item-note">Please get in touch to discuss this gift.</p>\n                <a class="registry-product-link" href="#contacts" aria-label="Get in touch about ${escape(item.name)}">Get in touch <span aria-hidden="true">→</span></a>`;
  const enquiry = item.enquire && url ? `<a class="registry-enquiry" href="#contacts" aria-label="Discuss this gift with our family: ${escape(item.name)}">Discuss this gift with our family</a>` : "";
  return `            <li class="registry-card" data-category="${escape(item.category)}">
              <div class="registry-media">
                ${image}
                <span class="registry-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
                ${badge}
              </div>
              <div class="registry-card-body">
                <p class="registry-category">${escape(item.category)}</p>
                <h4>${escape(item.name)}</h4>
                ${price}
                ${note}
                ${action}
                ${enquiry}
              </div>
            </li>`.split("\n").filter((line) => line.trim()).join("\n");
}).join("\n");

const filename = new URL("../public/index.html", import.meta.url);
const html = await readFile(filename, "utf8");
const list = /(<ul class="registry-list" id="registry-list" aria-label="Gift ideas">\r?\n)[\s\S]*?(\r?\n\s*<\/ul>)/;
if (!list.test(html)) throw new Error("Registry list not found");
const updated = html
  .replace(list, (_, start, end) => `${start}${cards}${end}`)
  .replace(/(<!-- CASH GIFTS START -->)[\s\S]*?(<!-- CASH GIFTS END -->)/, (_, start, end) => `${start}${cashMarkup}${end}`)
  .replace(/(<p class="registry-count"[^>]*>)[\s\S]*?(<\/p>)/, (_, start, end) => `${start}${globalThis.WEDDING_CONFIG.registry.items.length} gift ideas, chosen with love${end}`);
await writeFile(filename, updated);
console.log(`Synced ${globalThis.WEDDING_CONFIG.registry.items.length} gift cards, photos, and prices.`);
