const template = window.WEDDING_TEMPLATE;

if (!template) {
  throw new Error("Wedding template data failed to load.");
}

const byId = (id) => document.getElementById(id);

function getClientSlug() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  const candidate = parts[0];

  if (!candidate || candidate === "index.html" || candidate.includes(".")) {
    return null;
  }

  const slug = candidate.toLowerCase().replace(/[^a-z0-9-]/g, "");
  return slug || null;
}

function isProposalActive(proposal) {
  if (!proposal) return false;
  if (proposal.archived === true) return false;
  return proposal.active !== false;
}

function mountProposalShell() {
  const template = document.getElementById("proposal-template");
  if (!template) {
    throw new Error("Proposal template failed to load.");
  }
  document.body.innerHTML = template.innerHTML;
}

const INQUIRY_FORM_URL =
  "https://ECCreativeStudio.pixieset.com/contact-form/cf_hIrJTaFM5WDJJ8MO0uQUgxW0z9Fq";

function showLanding() {
  const template = document.getElementById("landing-template");
  document.title = "EC Creative Studios | Wedding Photography and Film";
  if (template) {
    document.body.innerHTML = template.innerHTML;
    return;
  }

  document.body.innerHTML = `
    <main class="missing-proposal" id="site-landing">
      <div>
        <p class="eyebrow">EC Creative Studios</p>
        <h1>Wedding photography and film.</h1>
        <p>Warm, honest photographs of the people and moments that make a wedding feel like yours. Film is there if you want to hear the vows, laughter, and the day again.</p>
        <a class="button button-primary" href="${INQUIRY_FORM_URL}" target="_blank" rel="noopener">Request a Quote</a>
      </div>
    </main>
  `;
}

function loadClientProposal(slug) {
  return new Promise((resolve, reject) => {
    window.CLIENT_PROPOSAL = undefined;

    const script = document.createElement("script");
    script.src = `/clients/${encodeURIComponent(slug)}.js`;
    script.async = true;

    script.onload = () => {
      if (!window.CLIENT_PROPOSAL) {
        reject(new Error(`Client data for "${slug}" did not initialize.`));
        return;
      }
      resolve(window.CLIENT_PROPOSAL);
    };

    script.onerror = () => reject(new Error(`Client proposal "${slug}" was not found.`));
    document.head.appendChild(script);
  });
}

function showNotFound(slug) {
  document.title = "Proposal Unavailable | EC Creative Studios";
  document.body.innerHTML = `
    <main class="missing-proposal">
      <div>
        <p class="eyebrow">EC Creative Studios</p>
        <h1>This proposal is unavailable.</h1>
        <p>The link <strong id="missing-slug"></strong> may be incomplete or no longer active. If you would like wedding photography or film for your day, you can request a quote.</p>
        <a class="button button-primary" href="${INQUIRY_FORM_URL}" target="_blank" rel="noopener">Request a Quote</a>
      </div>
    </main>
  `;
  const slugEl = document.getElementById("missing-slug");
  if (slugEl) slugEl.textContent = `/${slug}`;
}

function setText(id, value) {
  const el = byId(id);
  if (el && value !== undefined && value !== null) el.textContent = value;
}

function setNodeText(selector, value) {
  const el = document.querySelector(selector);
  if (el && value !== undefined && value !== null) el.textContent = value;
}

function renderList(items) {
  return items.map((item) => `<li>${item}</li>`).join("");
}

function collectionCard(item, type, recommendedName) {
  const isVideo = type === "video";
  const isRecommended = item.name === recommendedName;

  const includes = item.includes?.length
    ? `
      <div class="collection-includes">
        <h4>${isVideo ? "Film Includes" : "Your Experience Includes"}</h4>
        <ul>${renderList(item.includes)}</ul>
      </div>
    `
    : "";

  const ideal = item.idealFor?.length
    ? `
      <div class="collection-ideal">
        <h4>Perfect For</h4>
        <ul>${renderList(item.idealFor)}</ul>
      </div>
    `
    : "";

  return `
    <article class="collection ${isVideo ? "video-card" : ""} ${isRecommended ? "featured" : ""}">
      <div class="collection-top">
        <div>
          <p class="collection-index">${item.numeral}</p>
          <h3>${item.name}</h3>
          ${item.subtitle ? `<p class="collection-subtitle">${item.subtitle}</p>` : ""}
          <p class="collection-tone">${item.tone}</p>
        </div>

        <div class="collection-price">
          <span>${item.hours}</span>
          <strong>${item.priceDisplay}</strong>
        </div>
      </div>

      <p class="collection-description">${item.description}</p>

      <div class="collection-details ${ideal ? "" : "single-column"}">
        ${ideal}
        ${includes}
      </div>
    </article>
  `;
}

function requestQuoteHref(proposal) {
  const subject = encodeURIComponent(
    `${proposal.client.fullName} · ${proposal.client.date} · Wedding Quote`
  );

  const body = encodeURIComponent(
    [
      "Hi Emma,",
      "",
      "I reviewed my proposal and I’m ready to talk through the options and have my official quote prepared.",
      "",
      `Name: ${proposal.client.fullName}`,
      `Wedding Date: ${proposal.client.date}`,
      "",
      "Thank you!"
    ].join("\n")
  );

  return `mailto:hello@eccreativestudios.com?subject=${subject}&body=${body}`;
}

function withClientPresentation(item, type, proposal) {
  // Personalize event language without changing shared pricing or contracted hours.
  const overrides = proposal.collectionPresentation?.[type]?.[item.id];
  if (!overrides) return item;
  const displayed = { ...item };
  for (const key of ["description", "idealFor", "includes", "tone", "subtitle"]) {
    if (Object.prototype.hasOwnProperty.call(overrides, key)) displayed[key] = overrides[key];
  }
  return displayed;
}

function initializeProposal(clientData) {
  const proposal = {
    ...template,
    ...clientData,
    photoCollections: clientData.photoCollections || template.photoCollections,
    videoAddons: clientData.videoAddons || template.videoAddons
  };

  const copy = proposal.pageCopy || {};
  const hasQuote = Boolean(proposal.quoteUrl);

  document.title = `${proposal.client.firstName}'s Wedding Story | Emma Cast Creative`;

  setText("client-name", proposal.client.firstName);
  setText("wedding-date", proposal.client.date);
  setText("ribbon-date", proposal.client.date);
  setText("venue", proposal.client.venue);
  if (proposal.client.location) {
    setText("location", proposal.client.location);
  } else {
    const locationEl = byId("location");
    if (locationEl) locationEl.remove();
  }
  setText("guest-count", proposal.client.guestCount);
  setText("hero-intro", copy.heroIntro || proposal.heroIntro);
  setText("footer-client", `${proposal.client.fullName} · Private Wedding Proposal`);
  setText("recommendation-eyebrow", `For ${proposal.client.firstName}`);
  setText("recommendation-title", proposal.recommendation.title);
  setText("recommendation-copy", proposal.recommendation.copy);

  setNodeText(".hero .eyebrow", copy.heroEyebrow);
  setNodeText(".hero h1 em", copy.heroTitleTail);
  setNodeText(".hero-photo figcaption", copy.heroCaption);

  setNodeText("#photography .chapter-heading .eyebrow", copy.photoEyebrow);
  setNodeText("#photography .chapter-heading h2", copy.photoTitle);
  setNodeText("#photography .chapter-heading > p:last-child", copy.photoIntro);

  setNodeText("#film .chapter-heading .eyebrow", copy.filmEyebrow);
  setNodeText("#film .chapter-heading h2", copy.filmTitle);
  setNodeText("#film .chapter-heading > p:last-child", copy.filmIntro);

  setNodeText(".reserve-copy > .eyebrow", copy.reserveEyebrow);
  setNodeText(".reserve-copy > h2", copy.reserveTitle);

  const vision = byId("vision-copy");
  const visionLead = copy.vision || proposal.vision;
  const visionTail = copy.visionTail || "Not just a record of the day, but the feeling of it.";
  if (vision && visionLead) {
    vision.innerHTML = `${visionLead} <em>${visionTail}</em>`;
  }

  const photoList = byId("photo-list");
  photoList.innerHTML = proposal.photoCollections
    .map((item) => collectionCard(withClientPresentation(item, "photo", proposal), "photo", proposal.recommendation.photoCollection))
    .join("");

  const videoList = byId("video-list");
  const visibleVideoAddons = proposal.videoAddons.filter((item) => item.id !== "none");
  videoList.innerHTML = visibleVideoAddons
    .map((item) => collectionCard(withClientPresentation(item, "video", proposal), "video", proposal.recommendation.videoAddon))
    .join("");

  const filmSection = byId("film");
  if (!visibleVideoAddons.length && filmSection) {
    filmSection.hidden = true;
  }

  if (proposal.filmFirst) {
    const photographySection = byId("photography");
    if (filmSection && photographySection && photographySection.parentNode) {
      photographySection.parentNode.insertBefore(filmSection, photographySection);
    }

    const navLinks = document.querySelector(".nav-links");
    const photographyNav = document.querySelector('.nav-links a[href="#photography"]');
    const filmNav = document.querySelector('.nav-links a[href="#film"]');
    if (navLinks && photographyNav && filmNav) {
      filmNav.textContent = "Film";
      photographyNav.textContent = "Photography Add On";
      navLinks.insertBefore(filmNav, photographyNav);
    }

    const exploreLink = document.querySelector('.hero-actions a.button');
    if (exploreLink) exploreLink.setAttribute("href", "#film");

    setNodeText(".image-caption span:first-child", "Film · Ceremony · Reception · Audio");
    setNodeText(
      ".experience-heading > p",
      "By the time the wedding arrives, film should already feel handled."
    );
    setNodeText(
      ".steps .step:first-child p",
      "Use this page to understand the film collections, optional photography, and our recommendation for your day."
    );
    setNodeText(
      ".steps .step:nth-child(2) p",
      "Open your official quote, select your film collection, add photography if desired, and review the final investment there."
    );

    const handoffSteps = document.querySelectorAll(".quote-handoff > div strong");
    if (handoffSteps.length >= 3) {
      handoffSteps[0].textContent = "Choose film";
      handoffSteps[1].textContent = "Add photography if you want it";
      handoffSteps[2].textContent = "Review your final investment";
    }

    const faq = document.querySelectorAll(".faq-list > details");
    if (faq.length >= 4) {
      faq[1].querySelector("summary").textContent = "Can we book film without photography?";
      faq[1].querySelector("p").textContent =
        "Yes. Film is the base collection. Photography is a separate add on and is completely optional.";
      faq[2].querySelector("summary").textContent =
        "Can our photography coverage be shorter than our film coverage?";
      faq[2].querySelector("p").textContent =
        "Yes. Some couples want film from the ceremony through the reception while photography begins later. We can position the photography hours where they matter most.";
      faq[3].querySelector("summary").textContent = "Where do we make our final selections?";
      faq[3].querySelector("p").textContent =
        "Your official Pixieset quote is the source of truth for your final film collection, photography add ons, and investment. This proposal is designed to help you understand the options before you choose.";
    }
  }

  if (proposal.photographyOnly) {
    if (filmSection) filmSection.hidden = true;

    document.querySelectorAll('.nav-links a[href="#film"]').forEach((link) => {
      link.hidden = true;
    });

    setNodeText(".image-caption span:first-child", "Family · Editorial · Candid · Celebration");
    setNodeText(".experience-heading > p", "When the wedding day arrives, you should feel confident that the photographs are taken care of.");
    setNodeText(".steps .step:first-child p", "Explore the photography options and our recommendation for your ceremony and reception.");

    const faq = document.querySelectorAll(".faq-list > details");
    if (faq.length >= 4) {
      faq[1].hidden = true;
      faq[2].hidden = true;
      faq[3].querySelector("summary").textContent = "How do we finalize our photography collection?";
      faq[3].querySelector("p").textContent = hasQuote
        ? "Review the coverage options here, then make your final choice in your official Pixieset quote."
        : "We can review your ceremony and reception timeline, then finalize an official Pixieset quote with the photography coverage, deliverables, and investment.";
    }
  }

  const priorityList = byId("priority-list");
  priorityList.innerHTML = "";
  proposal.priorities.forEach((priority, index) => {
    const article = document.createElement("article");
    article.className = "priority-card";
    article.innerHTML = `
      <span>${String(index + 1).padStart(2, "0")}</span>
      <h3>${priority.title}</h3>
      <p>${priority.copy}</p>
    `;
    priorityList.appendChild(article);
  });

  const quoteHref = hasQuote ? proposal.quoteUrl : requestQuoteHref(proposal);
  const fallbackLabel = copy.quoteButtonLabel || (hasQuote ? "Open Your Quote" : "Request Your Official Quote");

  document.querySelectorAll(".quote-link").forEach((link) => {
    link.href = quoteHref;

    if (hasQuote) {
      link.target = "_blank";
      link.rel = "noopener";
    } else {
      link.removeAttribute("target");
      link.removeAttribute("rel");
      link.textContent = fallbackLabel;
    }
  });

  const reserveLink = byId("reserve-link");
  if (reserveLink && copy.quoteButtonLabel) {
    reserveLink.textContent = copy.quoteButtonLabel;
  }

  setText(
    "reserve-copy",
    copy.reserveCopy ||
      (hasQuote
        ? `${proposal.client.firstName}, your final selections happen inside your official quote so your package, add-ons, and total always stay together in one place.`
        : `${proposal.client.firstName}, review the collections and let us know what feels closest to your day. We’ll prepare your official quote from there.`)
  );

  const handoffSteps = document.querySelectorAll(".quote-handoff > div strong");
  if (!hasQuote && handoffSteps.length >= 3) {
    handoffSteps[0].textContent = proposal.photographyOnly ? "Review photography coverage" : "Review the elopement options";
    handoffSteps[1].textContent = proposal.photographyOnly ? "Discuss the six-hour timeline" : "Tell us what feels right";
    handoffSteps[2].textContent = "We’ll prepare your official quote";
  }

  const sourceNote = document.querySelector(".quote-source-note");
  if (sourceNote) {
    sourceNote.textContent = hasQuote
      ? "Your quote opens in a new tab. Final package selections and totals are confirmed there."
      : "Your final selections and total will be confirmed in the official quote we prepare for you.";
  }

  const steps = document.querySelectorAll(".steps .step");
  if (!hasQuote && steps.length >= 3) {
    steps[0].querySelector("h3").textContent = "Explore";
    steps[0].querySelector("p").textContent =
      "Use this page to compare the coverage options and see the direction we think best fits your day.";

    steps[1].querySelector("h3").textContent = "Tell Us";
    steps[1].querySelector("p").textContent =
      proposal.photographyOnly
        ? "Tell us about your preferred hours, the ceremony and reception timing, and any important moments you want photographed."
        : "Let us know which photography option feels right and whether you want to add film.";

    steps[2].querySelector("h3").textContent = "Quote";
    steps[2].querySelector("p").textContent =
      "We’ll prepare the official quote with your final collection, add-ons, and investment in one place.";
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -3% 0px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }
}

const slug = getClientSlug();

if (!slug) {
  showLanding();
} else {
  loadClientProposal(slug)
    .then((clientData) => {
      if (!isProposalActive(clientData)) {
        showNotFound(slug);
        return;
      }
      mountProposalShell();
      initializeProposal(clientData);
    })
    .catch(() => showNotFound(slug));
}