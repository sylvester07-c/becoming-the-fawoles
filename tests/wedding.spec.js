import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import "../public/wedding-config.js";
import "../public/script.js";
import { pathToFileURL } from "node:url";
import path from "node:path";
const { getCountdown, createCalendarEvent, getRegistryUrl, formatRegistryPrice } =
  globalThis.WEDDING_UTILS;
const wedding = globalThis.WEDDING_CONFIG;
test("countdown handles exact dates, rollovers, and the celebration state", () => {
  const target = "2027-01-23T10:00:00+01:00";
  expect(getCountdown(target, Date.parse("2027-01-22T08:58:59+01:00"))).toEqual(
    { days: 1, hours: 1, minutes: 1, seconds: 1, complete: false },
  );
  expect(getCountdown(target, Date.parse("2027-01-23T09:59:59+01:00"))).toEqual(
    { days: 0, hours: 0, minutes: 0, seconds: 1, complete: false },
  );
  expect(getCountdown(target, Date.parse(target))).toEqual({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    complete: true,
  });
  expect(
    getCountdown(target, Date.parse("2027-02-01T00:00:00Z")).complete,
  ).toBe(true);
});
test("calendar files use the invitation times, UTC, escaping, and folded lines", () => {
  for (const [index, event] of wedding.events.entries()) {
    const content = createCalendarEvent(event);
    expect(content).toContain(
      `DTSTART:202701${index === 0 ? "07T120000" : "23T090000"}Z`,
    );
    expect(content).toContain("BEGIN:VEVENT\r\n");
    expect(content.replace(/\r\n /g, "")).toContain(event.venue);
    expect(content).toContain(
      "Together in love\\, united in Christ\\, for His glory.",
    );
    expect(content).not.toContain("DTEND");
    for (const line of content.split("\r\n"))
      expect(Buffer.byteLength(line, "utf8")).toBeLessThanOrEqual(75);
  }
});
test("the configurable registry only enables valid HTTPS links", () => {
  const original = wedding.registry.url;
  try {
    expect(getRegistryUrl()).toBeNull();
    wedding.registry.url = "javascript:alert(1)";
    expect(getRegistryUrl()).toBeNull();
    wedding.registry.url = "https://example.com/our-registry";
    expect(getRegistryUrl()).toBe("https://example.com/our-registry");
  } finally {
    wedding.registry.url = original;
  }
});
test("invitation facts, links, downloads, and honest placeholders", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const broken = [];
  page.on("response", (response) => {
    if (response.status() >= 400) broken.push(response.url());
  });
  await page.goto("/");
  await expect(page).toHaveTitle(/Favour & Oluwatobiloba/);
  await expect(page.locator("h1")).toContainText("Oluwatobiloba");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Wedding Details" })
    .click();
  await expect(page).toHaveURL(/#details$/);
  await expect(page.locator("#details")).toContainText("Eddy Nwimazu Compound");
  await expect(page.locator("#details")).toContainText(
    "30, Kings Avenue, Ojodu Berger, Lagos.",
  );
  for (const event of wedding.events) {
    const map = page.locator(
      `a[href*="google.com/maps"][href*="${encodeURIComponent(event.venue.split(" ")[0])}"]`,
    );
    await expect(map).toHaveAttribute("target", "_blank");
  }
  const downloadEvent = page.waitForEvent("download");
  await page
    .getByRole("button", {
      name: "Add to calendar: Church Wedding",
      exact: true,
    })
    .click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe(
    "favour-and-oluwatobiloba-church.ics",
  );
  await expect(
    page.getByRole("link", { name: "Browse our gift list" }),
  ).toHaveAttribute("href", "#registry-gifts");
  await expect(page.locator(".registry-card")).toHaveCount(28);
  await expect(page.locator("#programme")).toContainText(
    "The finer details, coming soon.",
  );
  expect(
    (await page.request.get("/assets/invitation.pdf")).headers()[
      "content-type"
    ],
  ).toContain("application/pdf");
  expect((await page.request.get("/assets/og-image-outdoors.jpg")).ok()).toBe(true);
  await page.locator(".footer").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  expect(broken).toEqual([]);
  expect(errors).toEqual([]);
});
test("gift categories filter the supplied list and the car leads to the contacts", async ({ page }) => {
  await page.goto("/#registry-gifts");
  const cards = page.locator(".registry-card:visible");
  await expect(cards).toHaveCount(28);
  await expect(cards.last().locator("h4")).toHaveText("Inverter air conditioner (1.5HP)");
  await expect(cards.last().locator(".registry-number")).toHaveText("28");
  await expect(cards.last().locator(".registry-price")).toHaveText("₦309,800");
  await expect(page.locator(".registry-list .registry-product-link[target='_blank']")).toHaveCount(27);
  await expect(page.locator(".registry-media img")).toHaveCount(28);
  await expect(page.locator(".registry-price").first()).toHaveText("₦44,000");
  await expect(page.locator(".registry-availability")).toHaveText("Currently out of stock");
  for (const [index, item] of wedding.registry.items.entries()) {
    const card = page.locator(".registry-card").nth(index);
    await expect(card.locator("h4")).toHaveText(item.name);
    if (item.price) {
      await expect(card.locator(".registry-price")).toHaveText(formatRegistryPrice(item));
    } else {
      await expect(card.locator(".registry-price")).toHaveCount(0);
    }
    const image = card.locator("img");
    await expect(image).toHaveAttribute("src", item.image);
    await expect(image).toHaveAttribute("alt", item.imageAlt);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBe(true);
    if (item.url) {
      await expect(card.locator(".registry-product-link")).toHaveAttribute("href", item.url);
      await expect(card.locator(".registry-product-link")).toHaveAttribute("rel", "noopener noreferrer");
    }
  }
  const kitchen = page.getByRole("button", { name: "Kitchen & dining", exact: true });
  await kitchen.click();
  await expect(kitchen).toHaveAttribute("aria-pressed", "true");
  await expect(cards).toHaveCount(19);
  await expect(page.locator(".registry-count")).toHaveText("19 gift ideas · Kitchen & dining");
  await page.getByRole("button", { name: "Home & living", exact: true }).click();
  await expect(cards).toHaveCount(8);
  const special = page.getByRole("button", { name: "A special wish", exact: true });
  await special.focus();
  await page.keyboard.press("Enter");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("2011 Hyundai Elantra");
  await expect(cards.locator(".registry-price, .registry-price-note")).toHaveCount(0);
  await expect(page.locator(".registry-count")).toHaveText("1 gift idea · A special wish");
  await page.getByRole("link", { name: "Get in touch about 2011 Hyundai Elantra", exact: true }).click();
  await expect(page).toHaveURL(/#contacts$/);
  await expect(page.locator("#contacts")).toBeInViewport();
  await page.getByRole("button", { name: "All gifts", exact: true }).click();
  await expect(cards).toHaveCount(28);
});

test("cash gifts copy the account number and offer manual copying when clipboard access fails", async ({ page }) => {
  await page.addInitScript(() => {
    window.cashClipboardTest = { value: "", denied: false };
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value) => {
          if (window.cashClipboardTest.denied) throw new Error("Clipboard permission denied");
          window.cashClipboardTest.value = value;
        },
      },
    });
  });
  await page.goto("/#cash-gifts");
  const section = page.locator("#cash-gifts");
  await expect(section.locator(".cash-bank")).toHaveText("UBA");
  await expect(section.locator(".cash-account-name")).toHaveText("Fawole Oluwatobi Kingsley");
  const account = section.getByLabel("Account number", { exact: true });
  await expect(account).toHaveValue("2095010999");
  await expect(account).toHaveAttribute("readonly", "");
  const button = section.getByRole("button", { name: "Copy account number", exact: true });
  await button.click();
  await expect.poll(() => page.evaluate(() => window.cashClipboardTest.value)).toBe("2095010999");
  await expect(section.locator(".cash-copy-status")).toHaveText("Account number copied.");
  await page.evaluate(() => { window.cashClipboardTest.denied = true; });
  await button.click();
  await expect(account).toBeFocused();
  expect(await account.evaluate((input) => [input.selectionStart, input.selectionEnd])).toEqual([0, 10]);
  await expect(section.locator(".cash-copy-status")).toHaveText("Account number selected. Please copy it manually.");
});

test("all gift links remain available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(pathToFileURL(path.resolve("public/index.html")).href);
    await expect(page.locator(".registry-card")).toHaveCount(28);
    await expect(page.locator(".registry-count")).toHaveText("28 gift ideas, chosen with love");
    await expect(page.locator(".registry-filters")).toBeHidden();
    await expect(page.locator(".cash-bank")).toHaveText("UBA");
    await expect(page.locator(".cash-account-name")).toHaveText("Fawole Oluwatobi Kingsley");
    await expect(page.getByLabel("Account number", { exact: true })).toHaveValue("2095010999");
    await expect(page.locator(".cash-copy-button")).toBeHidden();
    for (const [index, item] of wedding.registry.items.entries()) {
      const card = page.locator(".registry-card").nth(index);
      await expect(card.locator("h4")).toHaveText(item.name);
      await expect(card.locator(".registry-product-link")).toHaveAttribute("href", item.url || "#contacts");
      await expect(card.locator("img")).toHaveAttribute("src", item.image);
      if (item.price) {
        await expect(card.locator(".registry-price")).toHaveText(formatRegistryPrice(item));
      } else {
        await expect(card.locator(".registry-price")).toHaveCount(0);
      }
    }
  } finally {
    await context.close();
  }
});

test("gallery opens, navigates with keys, closes, and restores focus", async ({
  page,
}) => {
  await page.goto("/#gallery");
  const first = page.getByRole("button", {
    name: "View photo 1: A day with you",
    exact: true,
  });
  await first.click();
  await expect(
    page.getByRole("dialog", { name: "Photo gallery" }),
  ).toBeVisible();
  await expect(page.locator(".lightbox-figure figcaption")).toContainText(
    "1 / 8",
  );
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".lightbox-figure figcaption")).toContainText(
    "8 / 8",
  );
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".lightbox-figure figcaption")).toContainText(
    "1 / 8",
  );
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", { name: "Photo gallery" }),
  ).not.toBeVisible();
  await expect(first).toBeFocused();
  await page.getByRole("button", { name: "A few more moments" }).click();
  await expect(page.locator(".photo-button")).toHaveCount(8);
  for (const image of await page.locator(".photo-button:visible img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0))
      .toBe(true);
  }
});
test("mobile menu supports section links, escape, focus, and active state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await expect(
    page.getByRole("dialog", { name: "Navigation", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Gift Registry" })
    .click();
  await expect(page).toHaveURL(/#registry$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await menu.click();
  await expect(
    page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Gift Registry" }),
  ).toHaveAttribute("aria-current", "location");
});
test("countdown updates each second and becomes a celebration at the wedding", async ({
  page,
}) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date("2027-01-23T08:59:58Z"));
  await page.goto("/");
  await expect(page.locator(".countdown-unit").last()).toContainText("02");
  await page.clock.runFor(1000);
  await expect(page.locator(".countdown-unit").last()).toContainText("01");
  await page.clock.runFor(1000);
  await expect(page.locator(".countdown-heading")).toContainText(
    "Our forever has begun.",
  );
  await expect(page.getByRole("timer")).toHaveCount(0);
});
test("desktop and mobile meet automated WCAG AA checks", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    for (const id of ["home", "details", "programme", "gallery", "registry"])
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.locator(".footer").scrollIntoViewIfNeeded();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    ).toEqual([]);
  }
});
test("responsive layouts have no horizontal overflow or clipped names", async ({
  page,
}) => {
  // Six widths and three full-page screenshots include the full photo registry.
  test.setTimeout(60000);
  for (const width of [320, 390, 640, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      nameWidth: document.querySelector(".hero-groom").scrollWidth,
      nameSpace: document.querySelector(".hero-groom").clientWidth,
    }));
    expect(dimensions.content, `page width ${width}`).toBeLessThanOrEqual(
      dimensions.width,
    );
    expect(dimensions.nameWidth, `name width ${width}`).toBeLessThanOrEqual(
      dimensions.nameSpace,
    );
    if ([390, 768, 1440].includes(width)) {
      for (const selector of [
        "#welcome",
        "#details",
        "#programme",
        "#gallery",
        "#registry",
        ".footer",
      ])
        await page.locator(selector).scrollIntoViewIfNeeded();
      for (const image of await page
        .locator(".photo-button:visible img")
        .all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((img) => img.decode());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `tmp/screenshots/static-wedding-${width}.png`,
        fullPage: true,
      });
    }
  }
});
test("index.html works directly from disk without a server or build", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(pathToFileURL(path.resolve("public/index.html")).href);
  await expect(page.locator("h1")).toContainText("Oluwatobiloba");
  await expect(page.getByRole("timer")).toBeVisible();
  await page
    .getByRole("button", { name: "View photo 1: A day with you", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Photo gallery" }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".lightbox-figure img")
        .evaluate((image) => image.complete && image.naturalWidth > 0),
    )
    .toBe(true);
  await page.keyboard.press("Escape");
  const downloadEvent = page.waitForEvent("download");
  await page
    .getByRole("button", {
      name: "Add to calendar: Church Wedding",
      exact: true,
    })
    .click();
  expect((await downloadEvent).suggestedFilename()).toBe(
    "favour-and-oluwatobiloba-church.ics",
  );
  expect(errors).toEqual([]);
});
test("configured registry and programme appear without changing the HTML", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let stored;
    Object.defineProperty(window, "WEDDING_CONFIG", {
      configurable: true,
      get: () => stored,
      set: (value) => {
        value.registry.url = "https://example.com/our-registry";
        value.programme = [
          {
            title: "Confirmed programme entry",
            time: "10:00 AM",
            description: "Test content only",
            participant: "Named participant",
          },
        ];
        stored = value;
      },
    });
  });
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "View gift registry" }),
  ).toHaveAttribute("href", "https://example.com/our-registry");
  await expect(
    page.getByRole("link", { name: "View gift registry" }),
  ).toHaveAttribute("target", "_blank");
  await expect(page.locator(".service-list li")).toHaveCount(1);
  await expect(page.locator(".service-list li")).toContainText(
    "Confirmed programme entry",
  );
  await expect(page.locator(".service-list li")).toContainText(
    "Named participant",
  );
});
