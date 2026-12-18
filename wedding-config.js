// Edit this file to update wedding content and external links.
(function () {
  "use strict";
  // All event facts below are transcribed from Tobi IV2.pdf.
  // Add the registry URL and the exact order of service when supplied by the couple.
  const wedding = {
    title: "Becoming the Fawoles",
    couple: {
      bride: { firstName: "Favour", fullName: "Nnabude Favour" },
      groom: { firstName: "Oluwatobiloba", fullName: "Fawole Oluwatobiloba" },
      initials: "F&O",
    },
    tagline: "Together in love, united in Christ, for His glory.",
    welcome:
      "With grateful hearts and so much joy, we invite you to celebrate the beginning of our forever. Your love, prayers, and presence mean the world to us. We cannot wait to share these beautiful days with you.",
    verse:
      "Whoso findeth a wife findeth a good thing, and obtaineth favour of the LORD.",
    verseReference: "Proverbs 18:22 (KJV)",
    families: {
      bride: [
        "Late Mr. Edwin Chukwuemeka Nwimazu",
        "Late Mrs. Ngozi Livina Nwimazu",
      ],
      groom: ["Mr and Mrs Abiodun Oluwaseun Fawole"],
    },
    events: [
      {
        id: "traditional",
        title: "Traditional Wedding",
        date: "2027-01-07T13:00:00+01:00",
        day: "07",
        weekday: "Thursday",
        month: "January 2027",
        time: "1:00 PM",
        venue: "Eddy Nwimazu Compound",
        address: "Ubaekwem.",
        mapsQuery: "Eddy Nwimazu Compound, Ubaekwem",
      },
      {
        id: "church",
        title: "Church Wedding",
        date: "2027-01-23T10:00:00+01:00",
        day: "23",
        weekday: "Saturday",
        month: "January 2027",
        time: "10:00 AM",
        venue: "Sovereign Grace Bible Church",
        address: "30, Kings Avenue, Ojodu Berger, Lagos.",
        mapsQuery:
          "Sovereign Grace Bible Church, 30 Kings Avenue, Ojodu Berger, Lagos, Nigeria",
      },
    ],
    countdownDate: "2027-01-23T10:00:00+01:00",
    timezone: "West Africa Time (WAT)",
    colours: [
      { name: "Purple", hex: "#4b1248" },
      { name: "White", hex: "#ffffff" },
      { name: "Champagne gold", hex: "#d6b875" },
    ],
    registry: {
      url: "", // Set to the external HTTPS wedding registry URL when available.
      message:
        "Having you with us is the most beautiful gift. If you would also like to bless our new beginning with a little something, we are truly grateful for your thoughtfulness and generosity.",
    },
    // Preserve the exact supplied order. Empty until the couple provides the programme.
    programme: [],
    reception: "",
    hashtag: "", // No wedding hashtag was supplied on the invitation.
    contacts: [
      {
        name: "Ayomide Bamidele",
        family: "Bride’s family",
        phone: "+234 906 079 8558",
        tel: "+2349060798558",
      },
      {
        name: "Favour Olutayo",
        family: "Groom’s family",
        phone: "+234 907 280 1672",
        tel: "+2349072801672",
      },
    ],
    gallery: [
      {
        src: "assets/images/a-day-with-you.webp",
        alt: "Favour and Oluwatobiloba together outdoors on a green hillside",
        caption: "A day with you",
        position: "50% 55%",
      },
      {
        src: "assets/images/our-favourite-day.webp",
        alt: "Oluwatobiloba in a tuxedo beside Favour in a pink dress holding white flowers",
        caption: "All dressed up, together",
        position: "50% 42%",
      },
      {
        src: "assets/images/side-by-side.webp",
        alt: "Favour and Oluwatobiloba taking a mirror photo together",
        caption: "The little moments",
        position: "50% 45%",
      },
      {
        src: "assets/images/everyday-love.webp",
        alt: "Favour and Oluwatobiloba smiling together in a close-up selfie",
        caption: "My favourite company",
        position: "50% 45%",
      },
      {
        src: "assets/images/celebration.webp",
        alt: "Favour and Oluwatobiloba dressed in blue and black at a celebration",
        caption: "Reasons to celebrate",
        position: "50% 48%",
      },
      {
        src: "assets/images/together.webp",
        alt: "Favour in a pink dress standing beside Oluwatobiloba in a tuxedo",
        caption: "Always by your side",
        position: "50% 48%",
      },
      {
        src: "assets/images/just-us.webp",
        alt: "Favour and Oluwatobiloba posing side by side for a mirror photo",
        caption: "Just the two of us",
        position: "50% 45%",
      },
      {
        src: "assets/images/little-moments.webp",
        alt: "Favour leaning close to Oluwatobiloba in a mirror selfie",
        caption: "Everyday kind of love",
        position: "50% 45%",
      },
      {
        src: "assets/images/all-dressed-up.webp",
        alt: "Favour and Oluwatobiloba posing in front of lilac drapery",
        caption: "Better together",
        position: "50% 48%",
      },
    ],
  };
  const navigation = [
    { id: "home", label: "Home" },
    { id: "details", label: "Wedding Details" },
    { id: "programme", label: "Programme" },
    { id: "registry", label: "Gift Registry" },
    { id: "gallery", label: "Gallery" },
  ];
  function getRegistryUrl() {
    try {
      const parsed = new URL(wedding.registry.url);
      return parsed.protocol === "https:" ? parsed.href : null;
    } catch {
      return null;
    }
  }

  globalThis.WEDDING_CONFIG = wedding;
  globalThis.WEDDING_NAVIGATION = navigation;
})();
