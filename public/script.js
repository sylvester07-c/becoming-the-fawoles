/* Vanilla JavaScript: no framework, imports, CDN, or build step required. */
(function () {
  "use strict";

  const wedding = globalThis.WEDDING_CONFIG;

  function getCountdown(target, now = Date.now()) {
    const remaining = Math.max(0, new Date(target).getTime() - now);
    return {
      days: Math.floor(remaining / 86400000),
      hours: Math.floor((remaining / 3600000) % 24),
      minutes: Math.floor((remaining / 60000) % 60),
      seconds: Math.floor((remaining / 1000) % 60),
      complete: remaining === 0,
    };
  }

  function getRegistryUrl(value = wedding.registry.url) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function formatRegistryPrice(item) {
    if (!Number.isFinite(item.price) || item.price <= 0) return "";
    const formatter = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: item.currency || "NGN",
      maximumFractionDigits: 0,
    });
    const price = formatter.format(item.price);
    return Number.isFinite(item.priceMax) && item.priceMax > item.price
      ? `${price} – ${formatter.format(item.priceMax)}`
      : price;
  }

  function escapeIcs(value) {
    return value
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,");
  }

  function utcDate(value) {
    return new Date(value)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  }

  function createCalendarEvent(event) {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Becoming the Fawoles//Wedding//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${event.id}-2027@becoming-the-fawoles.local`,
      `DTSTAMP:${utcDate(new Date().toISOString())}`,
      `DTSTART:${utcDate(event.date)}`,
      `SUMMARY:${escapeIcs(`${wedding.couple.bride.firstName} & ${wedding.couple.groom.firstName} — ${event.title}`)}`,
      `LOCATION:${escapeIcs(`${event.venue}, ${event.address}`)}`,
      `DESCRIPTION:${escapeIcs(wedding.tagline)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    // Calendar lines use CRLF and fold at 75 UTF-8 bytes (RFC 5545).
    const encoder = new TextEncoder();
    return (
      lines
        .map((line) => {
          let result = "";
          let length = 0;
          for (const character of line) {
            const size = encoder.encode(character).length;
            if (length + size > 75) {
              result += "\r\n ";
              length = 1;
            }
            result += character;
            length += size;
          }
          return result;
        })
        .join("\r\n") + "\r\n"
    );
  }

  // Also available to the development tests; the website uses ordinary scripts.
  globalThis.WEDDING_UTILS = {
    getCountdown,
    getRegistryUrl,
    formatRegistryPrice,
    createCalendarEvent,
  };
  if (typeof document === "undefined") return;

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [
    ...parent.querySelectorAll(selector),
  ];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileMenu = $("#mobile-menu");
  const menuButton = $(".menu-toggle");
  const lightbox = $(".lightbox");
  const modalState = new WeakMap();
  let revealObserver;
  let currentPhoto = 0;
  let lightboxAnimation;

  function setText(selector, text, parent = document) {
    const element = $(selector, parent);
    if (element) element.textContent = text;
  }

  function icon(path, size = 16) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    for (const [key, value] of Object.entries({
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 1.5,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": true,
    }))
      svg.setAttribute(key, value);
    const line = document.createElementNS(svg.namespaceURI, "path");
    line.setAttribute("d", path);
    svg.append(line);
    return svg;
  }

  function coupleSignature(element) {
    const ampersand = document.createElement("span");
    ampersand.textContent = "&";
    element.replaceChildren(
      `${wedding.couple.bride.firstName} `,
      ampersand,
      ` ${wedding.couple.groom.firstName}`,
    );
  }

  function syncWeddingContent() {
    const { bride, groom } = wedding.couple;
    setText(".hero-bride", bride.firstName);
    setText(".hero-groom", groom.firstName);
    setText(".hero-date-numbers", "");
    const dateAmpersand = document.createElement("i");
    dateAmpersand.textContent = "&";
    $(".hero-date-numbers").append(
      `${wedding.events[0].day} `,
      dateAmpersand,
      ` ${wedding.events[1].day}`,
    );
    const [month, year] = wedding.events[0].month.split(" ");
    const yearLabel = document.createElement("b");
    yearLabel.textContent = year;
    $(".hero-date-label").replaceChildren(
      month.toUpperCase(),
      document.createElement("br"),
      yearLabel,
    );
    setText(
      ".wedding-seal textPath",
      `${wedding.title.toUpperCase()} · ${month.toUpperCase()} ${year} · `,
    );
    setText(
      ".welcome-copy > p:not(.eyebrow):not(.couple-signature)",
      wedding.welcome,
    );
    setText("#story-title", wedding.story.title);
    const storyParagraphs = wedding.story.paragraphs.map((text, index) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      if (index === 0) paragraph.className = "story-lead";
      if (index === wedding.story.paragraphs.length - 1)
        paragraph.className = "story-ending";
      return paragraph;
    });
    $(".story-opening").replaceChildren(...storyParagraphs.slice(0, 2));
    $(".story-continuation").replaceChildren(...storyParagraphs.slice(2));
    coupleSignature($(".couple-signature"));
    coupleSignature($(".footer-names"));
    setText(".footer-tagline", wedding.tagline);
    setText(
      ".registry-copy > p:not(.eyebrow):not(.registry-note)",
      wedding.registry.message,
    );
    setText(".verse blockquote", `“${wedding.verse}”`);
    setText(".verse cite", wedding.verseReference);
    setText(
      ".details-note",
      `All times are in ${wedding.timezone}. ${wedding.reception || "Reception details will be shared here when available."}`,
    );

    $$(".families-grid > div").forEach((element, index) => {
      $$(".family-name", element).forEach((name) => name.remove());
      for (const name of index === 0
        ? wedding.families.bride
        : wedding.families.groom) {
        const paragraph = document.createElement("p");
        paragraph.className = "family-name";
        paragraph.textContent = name;
        element.append(paragraph);
      }
    });

    $$("[data-event-index]").forEach((element) => {
      const event = wedding.events[Number(element.dataset.eventIndex)];
      if (!event) return;
      setText("h3", event.title, element);
      if (element.classList.contains("event")) {
        setText(".event-date > span", event.day, element);
        setText(".event-date b", event.weekday, element);
        setText(".event-date > div > span", event.month, element);
        const time = $("time", element);
        const zone = document.createElement("small");
        zone.textContent = "WAT";
        time.dateTime = event.date;
        time.replaceChildren(`${event.time} `, zone);
        const venue = document.createElement("strong");
        venue.textContent = event.venue;
        $(".event-info p:nth-child(2) > span", element).replaceChildren(
          venue,
          document.createElement("br"),
          event.address,
        );
        const directions = $(".event-actions > a", element);
        directions.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.mapsQuery)}`;
        setText(
          ".sr-only",
          ` to ${event.venue} (opens in a new tab)`,
          directions,
        );
        $(".calendar-button", element).setAttribute(
          "aria-label",
          `Add to calendar: ${event.title}`,
        );
      } else {
        const separator = document.createElement("span");
        separator.textContent = "·";
        $(".eyebrow", element).replaceChildren(
          `${event.day} ${event.month} `,
          separator,
          ` ${event.time} WAT`,
        );
        $("p:last-child", element).replaceChildren(
          event.venue,
          document.createElement("br"),
          event.address,
        );
      }
    });

    $$("[data-colour-index]").forEach((element) => {
      const colour = wedding.colours[Number(element.dataset.colourIndex)];
      if (!colour) return;
      $(".colour-swatch", element).style.backgroundColor = colour.hex;
      setText("span:last-child", colour.name, element);
    });

    $$("[data-contact-index]").forEach((element) => {
      const contact = wedding.contacts[Number(element.dataset.contactIndex)];
      if (!contact) return;
      setText(".eyebrow", contact.family, element);
      setText("h3", contact.name, element);
      setText("div > a", contact.phone, element);
      $$("a", element).forEach((link) => (link.href = `tel:${contact.tel}`));
      $(".contact-call", element).setAttribute(
        "aria-label",
        `Call ${contact.name}`,
      );
    });

    if (wedding.hashtag) {
      const hashtag = document.createElement("p");
      hashtag.className = "footer-hashtag";
      hashtag.textContent = wedding.hashtag;
      $(".footer-main").append(hashtag);
    }
  }

  function setupRegistry() {
    const url = getRegistryUrl();
    if (url) {
      const link = $(".registry-action");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.replaceChildren("View gift registry ", icon("M7 17 17 7M7 7h10v10", 17));
      const hint = document.createElement("span");
      hint.className = "sr-only";
      hint.textContent = " (opens in a new tab)";
      link.append(hint);
    }

    const items = wedding.registry.items || [];
    const list = $(".registry-list");
    const cards = items.map((item, index) => {
      const card = document.createElement("li");
      card.className = "registry-card";
      card.dataset.category = item.category;
      const media = document.createElement("div");
      media.className = "registry-media";
      if (item.image) {
        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.imageAlt || item.name;
        image.width = 680;
        image.height = 680;
        image.loading = "lazy";
        image.decoding = "async";
        media.append(image);
      }
      const number = document.createElement("span");
      number.className = "registry-number";
      number.setAttribute("aria-hidden", "true");
      number.textContent = String(index + 1).padStart(2, "0");
      media.append(number);
      if (item.availability === "out-of-stock") {
        const badge = document.createElement("span");
        badge.className = "registry-availability";
        badge.textContent = "Currently out of stock";
        media.append(badge);
      }
      const content = document.createElement("div");
      content.className = "registry-card-body";
      const category = document.createElement("p");
      category.className = "registry-category";
      category.textContent = item.category;
      const title = document.createElement("h4");
      title.textContent = item.name;
      content.append(category, title);
      const formattedPrice = formatRegistryPrice(item);
      if (formattedPrice) {
        const price = document.createElement("p");
        price.className = "registry-price";
        price.textContent = formattedPrice;
        content.append(price);
      }
      if (item.priceNote) {
        const note = document.createElement("p");
        note.className = "registry-price-note";
        note.textContent = item.priceNote;
        content.append(note);
      }
      const link = document.createElement("a");
      link.className = "registry-product-link";
      const productUrl = getRegistryUrl(item.url);
      if (productUrl) {
        link.href = productUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.append(`View on ${item.store} `, icon("M7 17 17 7M7 7h10v10"));
        link.setAttribute("aria-label", `View on ${item.store}: ${item.name} (opens in a new tab)`);
      } else {
        const note = document.createElement("p");
        note.className = "registry-item-note";
        note.textContent = "Please get in touch to discuss this gift.";
        content.append(note);
        link.href = "#contacts";
        link.append("Get in touch ", icon("M5 12h14m-6-6 6 6-6 6"));
        link.setAttribute("aria-label", `Get in touch about ${item.name}`);
      }
      content.append(link);
      if (item.enquire && productUrl) {
        const enquiry = document.createElement("a");
        enquiry.className = "registry-enquiry";
        enquiry.href = "#contacts";
        enquiry.textContent = "Discuss this gift with our family";
        enquiry.setAttribute("aria-label", `Discuss this gift with our family: ${item.name}`);
        content.append(enquiry);
      }
      card.append(media, content);
      return card;
    });
    list.replaceChildren(...cards);

    const filters = $(".registry-filters");
    const count = $(".registry-count");
    const categories = ["All gifts", ...new Set(items.map((item) => item.category))];
    const buttons = categories.map((category, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = category;
      button.setAttribute("aria-pressed", String(index === 0));
      button.setAttribute("aria-controls", list.id);
      button.addEventListener("click", () => {
        buttons.forEach((entry) => entry.setAttribute("aria-pressed", String(entry === button)));
        cards.forEach((card) => {
          card.hidden = index !== 0 && card.dataset.category !== category;
        });
        const visible = cards.filter((card) => !card.hidden).length;
        count.textContent = `${visible} ${visible === 1 ? "gift idea" : "gift ideas"}${index ? ` · ${category}` : ", chosen with love"}`;
      });
      return button;
    });
    filters.replaceChildren(...buttons);
    filters.hidden = items.length === 0;
    count.textContent = `${items.length} gift ideas, chosen with love`;
    setupCashGifts();
  }

  function setupCashGifts() {
    const cash = wedding.registry.cashGifts;
    const section = $("#cash-gifts");
    if (!cash?.bank || !cash?.accountName || !cash?.accountNumber) {
      section?.remove();
      return;
    }
    if (!section) return;
    setText(".cash-gifts-message", cash.message, section);
    setText(".cash-bank", cash.bank, section);
    setText(".cash-account-name", cash.accountName, section);
    const account = $("#cash-account-number", section);
    account.value = cash.accountNumber;
    const button = $(".cash-copy-button", section);
    const status = $(".cash-copy-status", section);
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(account.value);
        status.textContent = "Account number copied.";
      } catch {
        account.focus();
        account.select();
        status.textContent = "Account number selected. Please copy it manually.";
      }
    });
  }

  function setupProgramme() {
    if (!wedding.programme.length) return;
    const container = $(".order-of-service");
    const heading = document.createElement("p");
    heading.className = "eyebrow";
    heading.textContent = "Order of service";
    const list = document.createElement("ol");
    list.className = "service-list";
    wedding.programme.forEach((item, index) => {
      const row = document.createElement("li");
      const number = document.createElement("span");
      number.textContent = String(index + 1).padStart(2, "0");
      const content = document.createElement("div");
      if (item.time) {
        const time = document.createElement("time");
        time.textContent = item.time;
        content.append(time);
      }
      const title = document.createElement("h4");
      title.textContent = item.title;
      content.append(title);
      for (const value of [item.description, item.participant]) {
        if (!value) continue;
        const paragraph = document.createElement("p");
        paragraph.textContent = value;
        content.append(paragraph);
      }
      row.append(number, content);
      list.append(row);
    });
    container.replaceChildren(heading, list);
  }

  function setupCalendar() {
    $$("[data-calendar-index]").forEach((button) => {
      const event = wedding.events[Number(button.dataset.calendarIndex)];
      if (!event) return;
      const calendarIcon = $("svg", button).cloneNode(true);
      let timer;
      button.addEventListener("click", () => {
        const url = URL.createObjectURL(
          new Blob([createCalendarEvent(event)], {
            type: "text/calendar;charset=utf-8",
          }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = `favour-and-oluwatobiloba-${event.id}.ics`;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        $("svg", button).replaceWith(icon("M20 6 9 17l-5-5"));
        setText("span", "Downloaded", button);
        button.setAttribute("aria-label", `Downloaded: ${event.title}`);
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          $("svg", button).replaceWith(calendarIcon.cloneNode(true));
          setText("span", "Add to calendar", button);
          button.setAttribute("aria-label", `Add to calendar: ${event.title}`);
        }, 3500);
      });
    });
  }

  function setupCountdown() {
    const units = $(".countdown-units");
    const heading = $(".countdown-heading");
    const timer = $('[role="timer"]');
    let completed = false;
    function update() {
      const time = getCountdown(wedding.countdownDate);
      if (time.complete) {
        if (completed) return;
        completed = true;
        units.hidden = true;
        const emphasis = document.createElement("em");
        emphasis.textContent = "has begun.";
        $("h2", heading).replaceChildren("Our forever ", emphasis);
        setText("p:last-child", "Thank you for celebrating our love.", heading);
        const celebration = document.createElement("div");
        celebration.className = "countdown-celebration";
        const heart = $(".event-top > svg").cloneNode(true);
        heart.setAttribute("width", 45);
        heart.setAttribute("height", 45);
        const message = document.createElement("p");
        message.append(
          "Together in love.",
          document.createElement("br"),
          "United in Christ.",
        );
        celebration.append(heart, message);
        $(".countdown-inner").append(celebration);
        return;
      }
      const keys = ["days", "hours", "minutes", "seconds"];
      $$(".countdown-unit").forEach((element, index) =>
        setText(
          "span:first-child",
          String(time[keys[index]]).padStart(2, "0"),
          element,
        ),
      );
      timer.setAttribute(
        "aria-label",
        `${time.days} days, ${time.hours} hours, ${time.minutes} minutes until the church wedding`,
      );
    }
    const date = new Date(wedding.countdownDate).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Lagos",
    });
    setText("p:last-child", `Until our church wedding · ${date}`, heading);
    update();
    window.setInterval(update, 1000);
  }

  function openModal(dialog, trigger) {
    if (dialog.open) return;
    modalState.set(dialog, { trigger, overflow: document.body.style.overflow });
    document.body.style.overflow = "hidden";
    dialog.showModal();
    $(".icon-button", dialog)?.focus({ preventScroll: true });
  }

  function setupModal(dialog) {
    dialog.addEventListener("close", () => {
      const previous = modalState.get(dialog);
      document.body.style.overflow = previous?.overflow || "";
      previous?.trigger?.focus({ preventScroll: true });
      modalState.delete(dialog);
      if (dialog === mobileMenu)
        menuButton.setAttribute("aria-expanded", "false");
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  function setupNavigation() {
    menuButton.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "true");
      openModal(mobileMenu, menuButton);
    });
    $('[aria-label="Close navigation"]').addEventListener("click", () =>
      mobileMenu.close(),
    );
    $$('a[href^="#"]', mobileMenu).forEach((link) =>
      link.addEventListener("click", () => mobileMenu.close()),
    );
    window
      .matchMedia("(min-width: 960px)")
      .addEventListener("change", (event) => {
        if (event.matches && mobileMenu.open) mobileMenu.close();
      });

    const links = $$(".desktop-nav a, .mobile-menu nav a");
    const sections = globalThis.WEDDING_NAVIGATION.map((item) =>
      document.getElementById(item.id),
    );
    const header = $(".site-header");
    const hero = $(".hero");
    const heroImage = $(".hero-photo-frame > img");
    let scheduled = false;
    function update() {
      scheduled = false;
      header.classList.toggle("is-scrolled", window.scrollY > 25);
      let active = "home";
      let nearestTop = -Infinity;
      for (const section of sections) {
        const top = section.getBoundingClientRect().top;
        if (top <= window.innerHeight * 0.35 && top > nearestTop) {
          active = section.id;
          nearestTop = top;
        }
      }
      for (const link of links) {
        const selected = link.hash === `#${active}`;
        link.classList.toggle("is-active", selected);
        if (selected) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      heroImage.style.transform = reducedMotion.matches
        ? ""
        : `translateY(${Math.min(window.scrollY / hero.offsetHeight, 1) * 7}%)`;
    }
    function schedule() {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(update);
      }
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("hashchange", schedule);
    reducedMotion.addEventListener("change", schedule);
    update();
  }

  function showPhoto(index) {
    currentPhoto = (index + wedding.gallery.length) % wedding.gallery.length;
    const photo = wedding.gallery[currentPhoto];
    const image = $(".lightbox-figure img");
    image.src = photo.src;
    image.alt = photo.alt;
    const count = document.createElement("span");
    count.textContent = `${currentPhoto + 1} / ${wedding.gallery.length}`;
    $(".lightbox-figure figcaption").replaceChildren(photo.caption, count);
    lightboxAnimation?.cancel();
    if (!reducedMotion.matches)
      lightboxAnimation = image.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 220,
        easing: "ease-out",
      });
  }

  function setupGallery() {
    const grid = $(".photo-grid");
    const template = $(".photo-item").cloneNode(true);
    const fragment = document.createDocumentFragment();
    wedding.gallery.forEach((photo, index) => {
      const card = template.cloneNode(true);
      card.className = `photo-item photo-item-${index + 1} reveal`;
      card.hidden = index >= 6;
      card.style.setProperty("--reveal-delay", `${(index % 3) * 70}ms`);
      const button = $(".photo-button", card);
      button.dataset.photoIndex = index;
      button.setAttribute(
        "aria-label",
        `View photo ${index + 1}: ${photo.caption}`,
      );
      const image = $("img", card);
      image.src = photo.src;
      image.alt = photo.alt;
      image.style.objectPosition = photo.position;
      setText(".photo-overlay > span", photo.caption, card);
      setText(".photo-number", String(index + 1).padStart(2, "0"), card);
      button.addEventListener("click", () => {
        showPhoto(index);
        openModal(lightbox, button);
      });
      fragment.append(card);
    });
    grid.replaceChildren(fragment);
    const more = $(".gallery-more");
    setText("span", `6 of ${wedding.gallery.length} photographs`, more);
    more.hidden = wedding.gallery.length <= 6;
    $("button", more).addEventListener("click", () => {
      $$(".photo-item[hidden]").forEach((card) => {
        card.hidden = false;
        revealObserver?.observe(card);
      });
      const message = document.createElement("p");
      message.className = "gallery-end";
      message.append(
        "Every moment, better together. ",
        icon("M7 17 17 7M7 7h10v10", 15),
      );
      more.replaceWith(message);
    });
    $('[aria-label="Close photo"]').addEventListener("click", () =>
      lightbox.close(),
    );
    $(".lightbox-prev").addEventListener("click", () =>
      showPhoto(currentPhoto - 1),
    );
    $(".lightbox-next").addEventListener("click", () =>
      showPhoto(currentPhoto + 1),
    );
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showPhoto(currentPhoto + (event.key === "ArrowLeft" ? -1 : 1));
      }
    });
  }

  function setupReveals() {
    if (!("IntersectionObserver" in window) || reducedMotion.matches) return;
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" },
    );
    $$(".reveal").forEach((element) => {
      if (
        element.getBoundingClientRect().top < window.innerHeight &&
        !element.hidden
      )
        element.classList.add("is-visible");
      else revealObserver.observe(element);
    });
    document.documentElement.classList.add("animations-ready");
    reducedMotion.addEventListener("change", (event) => {
      if (event.matches) {
        document.documentElement.classList.remove("animations-ready");
        revealObserver.disconnect();
      }
    });
  }

  syncWeddingContent();
  setupRegistry();
  setupProgramme();
  setupCalendar();
  setupCountdown();
  setupModal(mobileMenu);
  setupModal(lightbox);
  setupNavigation();
  setupGallery();
  setupReveals();
  document.documentElement.classList.add("site-ready");
})();
