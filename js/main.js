(function () {
  "use strict";

  const config = window.STORE_CONFIG || {};
  const samples = window.INVITATION_SAMPLES || [];

  const samplesGrid = document.getElementById("samplesGrid");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const sampleRefSelect = document.getElementById("sampleRef");
  const packageSelect = document.getElementById("packageChoice");
  const orderForm = document.getElementById("orderForm");
  const copyOrderBtn = document.getElementById("copyOrderBtn");
  const formFeedback = document.getElementById("formFeedback");

  const sampleModal = document.getElementById("sampleModal");
  const modalSampleTitle = document.getElementById("modalSampleTitle");
  const modalCategoryBadge = document.getElementById("modalCategoryBadge");
  const modalChooseThemeBtn = document.getElementById("modalChooseThemeBtn");
  const closeSampleModalBtn = document.getElementById("closeSampleModal");
  const previewFrame = document.getElementById("previewFrame");
  const deviceButtons = document.querySelectorAll(".device-btn");

  const heroPreviewBtn = document.getElementById("heroPreviewBtn");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const toastEl = document.getElementById("toast");

  let activeSample = null;
  let countdownInterval = null;
  let toastTimeout = null;
  let parallaxCleanup = null;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  function formatWaDisplay(numberStr) {
    const clean = String(numberStr || "").replace(/\D/g, "");
    if (!clean) return "-";
    if (clean.startsWith("62")) {
      return "+" + clean.slice(0, 2) + " " + clean.slice(2, 5) + "-" + clean.slice(5, 9) + "-" + clean.slice(9);
    }
    return "+" + clean;
  }

  function hydrateStoreInfo() {
    document.querySelectorAll("[data-brand-name]").forEach((el) => {
      if (config.brandName) el.textContent = config.brandName;
    });

    const waDisplay = document.getElementById("displayWaNumber");
    if (waDisplay && config.whatsappNumber) {
      waDisplay.textContent = formatWaDisplay(config.whatsappNumber);
    }

    const hoursEl = document.getElementById("displayWorkingHours");
    if (hoursEl && config.workingHours) {
      hoursEl.textContent = config.workingHours;
    }

    const igEl = document.getElementById("footerInstagram");
    if (igEl && config.instagramHandle) {
      igEl.textContent = config.instagramHandle;
    }

    const yearEl = document.getElementById("currentYear");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function populateSampleDropdown() {
    if (!sampleRefSelect) return;
    samples.forEach((sample) => {
      const opt = document.createElement("option");
      opt.value = `${sample.name} (${sample.categoryLabel})`;
      opt.textContent = `${sample.name} — ${sample.categoryLabel} (${sample.tierBadge})`;
      sampleRefSelect.appendChild(opt);
    });
  }

  function buildSampleThumbHtml(sample) {
    const p = sample.palette;
    const prev = sample.preview;
    const layout = sample.layoutVariant || "heritage-split";
    const imgHtml = `<img src="${escapeHtml(sample.image)}" alt="${escapeHtml(sample.name)}" class="sample-photo-img" loading="lazy" />`;
    const overlayHtml = `
      <div class="sample-overlay-box">
        <span class="sample-kicker">${escapeHtml(prev.kicker)}</span>
        <div class="sample-title" style="font-family: ${escapeHtml(p.titleFont || "var(--font-serif)")};">${escapeHtml(prev.title)}</div>
        <span class="sample-sub">${escapeHtml(prev.subtitle)}</span>
      </div>
    `;

    if (layout === "arch-window") {
      return `
        <div class="sample-thumb layout-arch-window" style="background: ${escapeHtml(p.surface)}; color: ${escapeHtml(p.text)};">
          <span class="sample-style-chip">${escapeHtml(sample.styleTag)}</span>
          <span class="sample-tier-pill">${escapeHtml(sample.tierBadge)}</span>
          <div class="arch-photo-wrap">${imgHtml}</div>
          ${overlayHtml}
        </div>
      `;
    }

    if (layout === "gallery-mat") {
      return `
        <div class="sample-thumb layout-gallery-mat" style="background: ${escapeHtml(p.surface)}; color: ${escapeHtml(p.text)};">
          <span class="sample-style-chip">${escapeHtml(sample.styleTag)}</span>
          <span class="sample-tier-pill">${escapeHtml(sample.tierBadge)}</span>
          <div class="mat-photo-wrap">${imgHtml}</div>
          ${overlayHtml}
        </div>
      `;
    }

    if (layout === "architectural-inset") {
      return `
        <div class="sample-thumb layout-architectural-inset" style="background: ${escapeHtml(p.surface)};">
          <span class="sample-style-chip">${escapeHtml(sample.styleTag)}</span>
          <span class="sample-tier-pill">${escapeHtml(sample.tierBadge)}</span>
          <div class="inset-photo-wrap">${imgHtml}</div>
          ${overlayHtml}
        </div>
      `;
    }

    if (layout === "photo-parallax") {
      return `
        <div class="sample-thumb layout-photo-parallax" style="background: ${escapeHtml(p.surface)}; color: ${escapeHtml(p.text)};">
          <span class="sample-style-chip">${escapeHtml(sample.styleTag)}</span>
          <span class="sample-tier-pill">${escapeHtml(sample.tierBadge)}</span>
          <div class="parallax-thumb-stage">${imgHtml}</div>
          ${overlayHtml}
        </div>
      `;
    }

    return `
      <div class="sample-thumb layout-${escapeHtml(layout)}" style="background: ${escapeHtml(p.surface)}; color: ${escapeHtml(p.text)};">
        <span class="sample-style-chip">${escapeHtml(sample.styleTag)}</span>
        <span class="sample-tier-pill">${escapeHtml(sample.tierBadge)}</span>
        ${imgHtml}
        ${overlayHtml}
      </div>
    `;
  }

  function renderSamples(filterCategory) {
    if (!samplesGrid) return;

    const filtered =
      filterCategory === "all"
        ? samples
        : samples.filter((item) => item.category === filterCategory);

    if (filtered.length === 0) {
      samplesGrid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: var(--ink-muted);">Belum ada sample di kategori ini.</p>`;
      return;
    }

    samplesGrid.innerHTML = filtered
      .map(
        (sample) => `
          <article class="sample-card" data-sample-id="${escapeHtml(sample.id)}">
            ${buildSampleThumbHtml(sample)}
            <div class="sample-body">
              <div class="sample-meta">
                <span>${escapeHtml(sample.categoryLabel)}</span>
                <span>Siap Pakai</span>
              </div>
              <h3>${escapeHtml(sample.name)}</h3>
              ${sample.parallax ? `<div class="parallax-live-chip">Efek foto paralaks</div>` : ""}
              <p>${escapeHtml(sample.description)}</p>
              <div class="sample-actions">
                <button type="button" class="btn btn-outline btn-sm js-preview-sample" data-id="${escapeHtml(sample.id)}">
                  Lihat Live Sample
                </button>
                <button type="button" class="btn btn-primary btn-sm js-choose-sample" data-id="${escapeHtml(sample.id)}">
                  Pilih Tema Ini
                </button>
              </div>
            </div>
          </article>
        `
      )
      .join("");
  }

  function chooseSampleAndScroll(sampleId) {
    const found = samples.find((s) => s.id === sampleId);
    if (!found) return;

    if (sampleRefSelect) {
      sampleRefSelect.value = `${found.name} (${found.categoryLabel})`;
    }
    if (packageSelect && found.recommendedPackage) {
      packageSelect.value = found.recommendedPackage;
    }

    closeSampleModal();
    const target = document.getElementById("custom-request");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
    showToast(`Tema "${found.name}" dipilih di formulir pesanan.`);
  }

  function renderCountdown(targetTimestamp) {
    const diff = Math.max(0, targetTimestamp - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    const dEl = document.getElementById("cdDays");
    const hEl = document.getElementById("cdHours");
    const mEl = document.getElementById("cdMins");
    const sEl = document.getElementById("cdSecs");
    if (dEl) dEl.textContent = String(days).padStart(2, "0");
    if (hEl) hEl.textContent = String(hours).padStart(2, "0");
    if (mEl) mEl.textContent = String(mins).padStart(2, "0");
    if (sEl) sEl.textContent = String(secs).padStart(2, "0");
  }

  function renderWishesHtml(wishes) {
    return wishes
      .map(
        (w) => `
          <div class="wish-item">
            <div class="wish-item-head">
              <strong>${escapeHtml(w.name)}</strong>
              <span class="wish-status">${escapeHtml(w.status)}</span>
            </div>
            <div>${escapeHtml(w.message)}</div>
          </div>
        `
      )
      .join("");
  }

  function openSampleModal(sampleId) {
    const sample = samples.find((s) => s.id === sampleId);
    if (!sample || !sampleModal || !previewFrame) return;

    activeSample = sample;
    clearInterval(countdownInterval);

    modalSampleTitle.textContent = `Live Sample: ${sample.name}`;
    modalCategoryBadge.textContent = sample.categoryLabel;

    const p = sample.palette;
    const prev = sample.preview;
    const wishesState = [...prev.wishes];
    const targetTimestamp = Date.now() + prev.daysAhead * 24 * 60 * 60 * 1000;

    const hostsHtml = (prev.hosts || [])
      .map(
        (h) => `
          <div class="invite-host-card">
            <div class="host-arch-avatar" style="background:${escapeHtml(p.accent)};">${escapeHtml(h.initial)}</div>
            <strong>${escapeHtml(h.name)}</strong>
            <p>${escapeHtml(h.parents)}</p>
            <span style="color:${escapeHtml(p.accent)};">${escapeHtml(h.ig)}</span>
          </div>
        `
      )
      .join("");

    const storyHtml = (prev.story || [])
      .map(
        (st) => `
          <div class="timeline-row">
            <span class="timeline-badge" style="background:${escapeHtml(p.accentSoft)}; color:${escapeHtml(p.accent)};">${escapeHtml(st.year)}</span>
            <div>
              <strong>${escapeHtml(st.title)}</strong>
              <p>${escapeHtml(st.text)}</p>
            </div>
          </div>
        `
      )
      .join("");

    const galleryHtml = (prev.gallery || [])
      .map(
        (gal) => `
          <div class="gallery-polaroid">
            <img src="${escapeHtml(sample.image)}" alt="${escapeHtml(gal.caption)}" style="object-position:${escapeHtml(gal.objectPos || "center")};" />
            <span>${escapeHtml(gal.caption)}</span>
          </div>
        `
      )
      .join("");

    const eventsHtml = prev.events
      .map(
        (ev) => `
          <div class="event-block">
            <strong>${escapeHtml(ev.title)}</strong>
            <div>${escapeHtml(ev.time)}</div>
            <div style="opacity:0.8;margin-top:2px;">${escapeHtml(ev.place)}</div>
          </div>
        `
      )
      .join("");

    const giftsHtml = prev.gifts
      .map(
        (g) => `
          <div class="gift-box">
            <div>
              <strong>${escapeHtml(g.bank)} • ${escapeHtml(g.number)}</strong>
              <div>a.n. ${escapeHtml(g.owner)}</div>
            </div>
            <button type="button" class="copy-rek-btn" style="background:${escapeHtml(p.accent)};" data-copy="${escapeHtml(g.number)}">
              Salin
            </button>
          </div>
        `
      )
      .join("");

    const calendarHref = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(prev.title + " — " + prev.kicker)}`;
    const useParallax = Boolean(sample.parallax);
    const parallaxScenesHtml = (prev.parallaxScenes || [])
      .map(
        (scene) => `
          <div class="invite-parallax-band">
            <div class="invite-parallax-band-media" data-parallax="0.22">
              <img src="${escapeHtml(sample.image)}" alt="${escapeHtml(scene.caption)}" style="object-position:${escapeHtml(scene.objectPos || "center")};" />
            </div>
            <div class="invite-parallax-band-caption">
              <div>
                <small>${escapeHtml(scene.kicker || sample.styleTag)}</small>
                <strong>${escapeHtml(scene.caption)}</strong>
              </div>
            </div>
          </div>
        `
      )
      .join("");

    const coverMediaHtml = sample.layers
      ? `<div class="paper-stage"><div class="paper-tilt">${sample.layers.map((src) => `<img src="${escapeHtml(src)}" alt="" />`).join("")}</div></div>`
      : useParallax
      ? `
          <div class="invite-parallax-stage">
            <div class="invite-parallax-layer" data-parallax="0.32">
              <img src="${escapeHtml(sample.image)}" alt="${escapeHtml(sample.name)}" />
            </div>
          </div>
        `
      : `<img src="${escapeHtml(sample.image)}" alt="${escapeHtml(sample.name)}" class="invite-cover-bg" />`;

    previewFrame.innerHTML = `
      <div class="invite-app v-${escapeHtml(sample.layoutVariant)} t-${escapeHtml(sample.id)}" style="--acc:${escapeHtml(p.accent)}; --soft:${escapeHtml(p.accentSoft)}; --paper:${escapeHtml(p.contentBg)}; color:${escapeHtml(p.text)}; background:${escapeHtml(p.contentBg)};">
        <div class="invite-cover${useParallax ? " is-parallax-cover" : ""}${sample.layers ? " is-layered" : ""}" id="inviteCoverScreen">
          ${coverMediaHtml}
          <div class="invite-cover-scrim" aria-hidden="true"></div>
          <div class="invite-cover-foreground">
            ${prev.monogram ? `<span class="invite-monogram-pill">${escapeHtml(prev.monogram)}</span>` : ""}
            <div class="invite-cover-kicker">${escapeHtml(prev.kicker)}</div>
            <h3 class="invite-cover-names" style="font-family:${escapeHtml(p.titleFont || "var(--font-serif)")};">${escapeHtml(prev.title)}</h3>
            <div class="invite-cover-date">${escapeHtml(prev.subtitle)}</div>
            <div class="invite-guest-box">
              <span>Kepada Yth.</span>
              <strong>${escapeHtml(prev.guestName)}</strong>
            </div>
            <button type="button" class="invite-open-btn" id="openInviteInsideBtn" style="background:${escapeHtml(p.accent)};">
              Buka Undangan
            </button>
            ${useParallax ? `<p class="invite-parallax-hint">Geser undangan untuk merasakan efek foto paralaks</p>` : ""}
          </div>
        </div>

        <div class="invite-content" id="inviteMainContent" hidden>
          <div class="invite-toolbar">
            <strong style="font-family:${escapeHtml(p.titleFont || "var(--font-serif)")}; font-size:1.3rem;">${escapeHtml(prev.title)}</strong>
            <button type="button" class="music-pill" id="musicToggleBtn" aria-pressed="true">♪ Musik: Aktif</button>
          </div>

          <div class="invite-inside-banner">
            <img src="${escapeHtml(sample.image)}" alt="${escapeHtml(prev.title)}" />
            <div class="invite-inside-banner-caption">
              <div>
                <small style="display:block;font-size:0.7rem;letter-spacing:0.12em;text-transform:uppercase;opacity:0.85;">${escapeHtml(prev.kicker)}</small>
                <strong style="font-family:${escapeHtml(p.titleFont || "var(--font-serif)")};font-size:1.55rem;">${escapeHtml(prev.title)}</strong>
              </div>
              <span style="font-size:0.74rem;opacity:0.9;">${escapeHtml(sample.styleTag)}</span>
            </div>
          </div>

          <div class="invite-section">
            <h4>Salam &amp; Doa</h4>
            <p class="invite-quote">${escapeHtml(prev.quote)}</p>
            <div class="invite-countdown-grid">
              <div class="invite-cd-box"><strong id="cdDays">00</strong><small>Hari</small></div>
              <div class="invite-cd-box"><strong id="cdHours">00</strong><small>Jam</small></div>
              <div class="invite-cd-box"><strong id="cdMins">00</strong><small>Menit</small></div>
              <div class="invite-cd-box"><strong id="cdSecs">00</strong><small>Detik</small></div>
            </div>
          </div>

          ${parallaxScenesHtml}

          ${hostsHtml ? `
          <div class="invite-section">
            <h4>Profil &amp; Keluarga</h4>
            <div class="invite-hosts-grid">${hostsHtml}</div>
          </div>` : ""}

          ${storyHtml ? `
          <div class="invite-section">
            <h4>Momen &amp; Rangkaian</h4>
            <div class="invite-timeline">${storyHtml}</div>
          </div>` : ""}

          <div class="invite-section">
            <h4>Waktu &amp; Lokasi</h4>
            ${eventsHtml}
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; margin-top:0.5rem;">
              <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" class="btn btn-sm" style="background:${escapeHtml(p.accent)}; color:#fff;">
                Google Maps
              </a>
              <a href="${escapeHtml(calendarHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline" style="border-color:${escapeHtml(p.accent)}; color:${escapeHtml(p.accent)};">
                Simpan Kalender
              </a>
            </div>
          </div>

          ${galleryHtml ? `
          <div class="invite-section">
            <h4>Galeri Momen</h4>
            <div class="invite-gallery-grid">${galleryHtml}</div>
          </div>` : ""}

          <div class="invite-section">
            <h4>Amplop Digital</h4>
            ${giftsHtml}
          </div>

          <div class="invite-section">
            <h4>Konfirmasi RSVP &amp; Ucapan</h4>
            <form class="mini-rsvp-form" id="miniRsvpForm">
              <input type="text" id="miniGuestName" placeholder="Nama Anda" required />
              <select id="miniGuestStatus">
                <option value="Hadir">InsyaAllah Hadir</option>
                <option value="Masih Ragu">Masih Ragu</option>
                <option value="Berhalangan">Maaf Berhalangan</option>
              </select>
              <textarea id="miniGuestMessage" rows="2" placeholder="Tulis doa atau ucapan..." required></textarea>
              <button type="submit" class="btn btn-sm" style="background:${escapeHtml(p.accent)}; color:#fff;">Kirim Ucapan (Demo)</button>
            </form>
            <div class="wishes-list" id="miniWishesList">
              ${renderWishesHtml(wishesState)}
            </div>
          </div>
        </div>
      </div>
    `;

    sampleModal.hidden = false;
    document.body.style.overflow = "hidden";
    bindInviteParallax();

    const coverEl = document.getElementById("inviteCoverScreen");
    const mainEl = document.getElementById("inviteMainContent");
    const openBtn = document.getElementById("openInviteInsideBtn");

    if (openBtn && coverEl && mainEl) {
      openBtn.addEventListener("click", () => {
        coverEl.style.display = "none";
        mainEl.hidden = false;
        revealSections(mainEl);
        renderCountdown(targetTimestamp);
        countdownInterval = setInterval(() => renderCountdown(targetTimestamp), 1000);
        const scroller = previewFrame.querySelector(".invite-app");
        if (scroller) {
          scroller.scrollTop = 0;
          requestAnimationFrame(() => {
            scroller.dispatchEvent(new Event("scroll"));
          });
        }
      });
    }

    const musicBtn = document.getElementById("musicToggleBtn");
    if (musicBtn) {
      musicBtn.addEventListener("click", () => {
        const isActive = musicBtn.getAttribute("aria-pressed") === "true";
        musicBtn.setAttribute("aria-pressed", String(!isActive));
        musicBtn.textContent = !isActive ? "♪ Musik: Aktif" : "♪ Musik: Jeda";
      });
    }

    previewFrame.querySelectorAll(".copy-rek-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const number = btn.getAttribute("data-copy") || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(number).then(() => {
            showToast(`Nomor rekening ${number} disalin!`);
          });
        } else {
          showToast(`Nomor rekening: ${number}`);
        }
      });
    });

    const miniRsvpForm = document.getElementById("miniRsvpForm");
    const miniWishesList = document.getElementById("miniWishesList");
    if (miniRsvpForm && miniWishesList) {
      miniRsvpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameInput = document.getElementById("miniGuestName");
        const statusInput = document.getElementById("miniGuestStatus");
        const msgInput = document.getElementById("miniGuestMessage");
        const name = nameInput.value.trim();
        const msg = msgInput.value.trim();
        if (!name || !msg) return;

        wishesState.unshift({
          name,
          status: statusInput.value,
          message: msg
        });
        miniWishesList.innerHTML = renderWishesHtml(wishesState);
        miniRsvpForm.reset();
        showToast("Ucapan demo berhasil ditambahkan!");
      });
    }
  }

  function revealSections(root) {
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { root: root.closest(".invite-app"), threshold: 0.08 }
    );
    const fx = document.createElement("div");
    fx.className = "invite-fx";
    fx.setAttribute("aria-hidden", "true");
    fx.innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="left:${i * 10 + 3}%;animation-delay:${(i * 7) % 10}s"></i>`).join("");
    root.prepend(fx);
    root.querySelectorAll(".invite-section").forEach((section) => {
      section.classList.add("will-reveal");
      observer.observe(section);
    });
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function bindInviteParallax() {
    if (typeof parallaxCleanup === "function") {
      parallaxCleanup();
      parallaxCleanup = null;
    }

    const scroller = previewFrame ? previewFrame.querySelector(".invite-app") : null;
    if (!scroller || prefersReducedMotion()) return;

    const layers = scroller.querySelectorAll("[data-parallax]");
    if (!layers.length) return;

    const update = () => {
      const scrollerRect = scroller.getBoundingClientRect();
      const center = scrollerRect.top + scrollerRect.height / 2;
      layers.forEach((layer) => {
        const speed = parseFloat(layer.getAttribute("data-parallax") || "0.25");
        const parent = layer.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const offset = (center - (rect.top + rect.height / 2)) * speed;
        layer.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    };

    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();

    parallaxCleanup = () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }

  function closeSampleModal() {
    if (!sampleModal) return;
    sampleModal.hidden = true;
    document.body.style.overflow = "";
    clearInterval(countdownInterval);
    if (typeof parallaxCleanup === "function") {
      parallaxCleanup();
      parallaxCleanup = null;
    }
  }

  function buildOrderSummaryText() {
    const customerName = document.getElementById("customerName").value.trim();
    const customerWa = document.getElementById("customerWa").value.trim();
    const eventType = document.getElementById("eventType").value;
    const packageChoice = document.getElementById("packageChoice").value;
    const sampleRef = document.getElementById("sampleRef").value;
    const eventDate = document.getElementById("eventDate").value || "Belum ditentukan";
    const budgetRange = document.getElementById("budgetRange").value;
    const customNotes = document.getElementById("customNotes").value.trim() || "-";

    return [
      `Halo ${config.brandName || "GaleriUndangan"}, saya ingin pesan / konsultasi undangan online:`,
      "",
      `*Nama Pemesan:* ${customerName}`,
      `*No. WhatsApp:* ${customerWa}`,
      `*Jenis Acara:* ${eventType}`,
      `*Pilihan Paket:* ${packageChoice}`,
      `*Referensi Tema/Sample:* ${sampleRef}`,
      `*Perkiraan Tanggal Acara:* ${eventDate}`,
      `*Estimasi Budget:* ${budgetRange}`,
      `*Catatan / Request Custom:* ${customNotes}`
    ].join("\n");
  }

  function validateOrderForm() {
    const customerName = document.getElementById("customerName").value.trim();
    const customerWa = document.getElementById("customerWa").value.trim();

    if (!customerName) {
      formFeedback.textContent = "Mohon isi nama pemesan terlebih dahulu.";
      formFeedback.classList.add("is-error");
      document.getElementById("customerName").focus();
      return false;
    }

    if (!customerWa || customerWa.replace(/\D/g, "").length < 9) {
      formFeedback.textContent = "Mohon isi nomor WhatsApp yang valid agar kami bisa menghubungi Anda.";
      formFeedback.classList.add("is-error");
      document.getElementById("customerWa").focus();
      return false;
    }

    formFeedback.classList.remove("is-error");
    return true;
  }

  // Event Listeners
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderSamples(btn.getAttribute("data-filter") || "all");
    });
  });

  if (samplesGrid) {
    samplesGrid.addEventListener("click", (e) => {
      const previewBtn = e.target.closest(".js-preview-sample");
      if (previewBtn) {
        openSampleModal(previewBtn.getAttribute("data-id"));
        return;
      }

      const chooseBtn = e.target.closest(".js-choose-sample");
      if (chooseBtn) {
        chooseSampleAndScroll(chooseBtn.getAttribute("data-id"));
      }
    });
  }

  if (heroPreviewBtn) {
    heroPreviewBtn.addEventListener("click", () => {
      openSampleModal("taman-botani");
    });
  }

  if (modalChooseThemeBtn) {
    modalChooseThemeBtn.addEventListener("click", () => {
      if (activeSample) {
        chooseSampleAndScroll(activeSample.id);
      }
    });
  }

  if (closeSampleModalBtn) {
    closeSampleModalBtn.addEventListener("click", closeSampleModal);
  }

  if (sampleModal) {
    sampleModal.addEventListener("click", (e) => {
      if (e.target === sampleModal) {
        closeSampleModal();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sampleModal && !sampleModal.hidden) {
      closeSampleModal();
    }
  });

  deviceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      deviceButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.getAttribute("data-device");
      if (mode === "desktop") {
        previewFrame.classList.remove("is-mobile");
        previewFrame.classList.add("is-desktop");
      } else {
        previewFrame.classList.remove("is-desktop");
        previewFrame.classList.add("is-mobile");
      }
    });
  });

  document.querySelectorAll(".select-package-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pkg = btn.getAttribute("data-package");
      if (packageSelect && pkg) {
        packageSelect.value = pkg;
      }
      const target = document.getElementById("custom-request");
      if (target) target.scrollIntoView({ behavior: "smooth" });
      showToast(`${pkg} dipilih.`);
    });
  });

  if (orderForm) {
    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateOrderForm()) return;

      const message = buildOrderSummaryText();
      const waTarget = String(config.whatsappNumber || "").replace(/\D/g, "");
      const waUrl = `https://wa.me/${waTarget}?text=${encodeURIComponent(message)}`;

      formFeedback.textContent = "Membuka WhatsApp dengan detail pesanan Anda...";
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  if (copyOrderBtn) {
    copyOrderBtn.addEventListener("click", () => {
      if (!validateOrderForm()) return;
      const summary = buildOrderSummaryText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(() => {
          formFeedback.textContent = "Ringkasan pesanan berhasil disalin ke clipboard!";
          showToast("Ringkasan pesanan disalin!");
        });
      } else {
        formFeedback.textContent = "Browser tidak mendukung salin otomatis. Silakan kirim via WhatsApp.";
      }
    });
  }

  // FAQ Accordion
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const answer = btn.nextElementSibling;
      btn.setAttribute("aria-expanded", String(!expanded));
      if (answer) {
        answer.hidden = expanded;
      }
    });
  });

  // Mobile Menu
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Init
  hydrateStoreInfo();
  populateSampleDropdown();
  renderSamples("all");
})();
