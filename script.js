(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const i18n = window.i18n || { t: (k) => k, lang: "he" };
  const t = (k) => i18n.t(k);
  const isRtl = () => document.documentElement.dir !== "ltr";

  /* ---------- Nav: solid on scroll, hide on scroll down ---------- */
  const nav = $("#nav");
  const fab = $(".fab");
  const hero = $(".hero");
  let lastY = 0;
  const isInView = (el) => {
    const r = el.getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  };
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-solid", y > 40);
    nav.classList.toggle("is-hidden", y > lastY && y > 500 && !document.body.classList.contains("menu-open"));
    fab.classList.toggle("show", y > hero.offsetHeight - 90 && !isInView($("#book")));
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile drawer ---------- */
  const burger = $("#burger");
  const drawer = $("#drawer");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", t(open ? "burger.close" : "burger.open"));
    drawer.setAttribute("aria-hidden", !open);
  };
  burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  burger.setAttribute("aria-label", t("burger.open"));
  $$("a", drawer).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Active section in nav ---------- */
  const links = $$(".nav__links a");
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      // The founder section belongs to the "team" link.
      const id = e.target.id === "founder" ? "team" : e.target.id;
      links.forEach((l) => l.classList.toggle("is-current", l.getAttribute("href") === "#" + id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["concept", "services", "works", "founder", "team", "academy", "space", "visit"].forEach((id) => { const el = document.getElementById(id); if (el) sectionObs.observe(el); });

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => revealObs.observe(el));
  // Fallback: if the observer is late or never fires, reveal anything already on screen.
  const revealVisible = () => $$(".reveal:not(.in)").forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight * 0.95) { el.classList.add("in"); revealObs.unobserve(el); }
  });
  let rvTick = false;
  addEventListener("scroll", () => { if (!rvTick) { rvTick = true; setTimeout(() => { rvTick = false; revealVisible(); }, 150); } }, { passive: true });
  addEventListener("load", revealVisible);
  setTimeout(revealVisible, 1200);

  /* ---------- Count-up stats ---------- */
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countObs.unobserve(e.target);
      $$("[data-count]", e.target).forEach((el) => {
        const end = +el.dataset.count;
        const suf = () => el.dataset.suffix || ""; // read each frame: the language may change mid-count
        el.dataset.counted = "1";
        if (reduce) { el.textContent = end + suf(); return; }
        const t0 = performance.now(), dur = 1600;
        const tick = (now) => {
          const p = Math.min((now - t0) / dur, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf();
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    });
  }, { threshold: 0.5 });
  const stats = $(".stats");
  if (stats) countObs.observe(stats);

  /* ---------- Durations ("45 min") ---------- */
  const renderMinutes = () => $$("[data-min]").forEach((el) => { el.textContent = el.dataset.min + t("unit.minSuffix"); });
  renderMinutes();

  /* ---------- Hero video ---------- */
  const video = $("#heroVideo");
  if (video) {
    if (reduce) { video.removeAttribute("autoplay"); video.pause(); }
    video.addEventListener("error", () => video.removeAttribute("src"), true); // poster stays if the file fails
    new IntersectionObserver(([e]) => {
      if (reduce) return;
      e.isIntersecting ? video.play().catch(() => {}) : video.pause();
    }).observe(video);
  }

  /* ---------- Parallax quote ---------- */
  const qbg = $(".quote__bg");
  if (qbg && !reduce) {
    const q = qbg.parentElement;
    const para = () => {
      const r = q.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      qbg.style.transform = `translate3d(0, ${p * -12}%, 0)`;
    };
    addEventListener("scroll", () => requestAnimationFrame(para), { passive: true });
    para();
  }

  /* ---------- Price list tabs ---------- */
  const tabs = $$('.tabs [role="tab"]');
  const ink = $(".tabs__ink");
  const moveInk = (tab) => {
    const parent = tab.parentElement.getBoundingClientRect();
    const r = tab.getBoundingClientRect();
    ink.style.left = r.left - parent.left + "px";
    ink.style.width = r.width + "px";
    ink.style.top = r.bottom - parent.top - 1 + "px";
  };
  const selectTab = (tab, focus) => {
    tabs.forEach((tb) => {
      const on = tb === tab;
      tb.setAttribute("aria-selected", on);
      tb.tabIndex = on ? 0 : -1;
      document.getElementById(tb.getAttribute("aria-controls")).hidden = !on;
    });
    moveInk(tab);
    if (focus) tab.focus();
  };
  const currentTab = () => tabs.find((tb) => tb.getAttribute("aria-selected") === "true");
  tabs.forEach((tb, i) => {
    tb.addEventListener("click", () => selectTab(tb));
    tb.addEventListener("keydown", (e) => {
      // Forward is ArrowLeft in Hebrew (RTL), ArrowRight in English/French.
      const fwd = isRtl() ? "ArrowLeft" : "ArrowRight", back = isRtl() ? "ArrowRight" : "ArrowLeft";
      const dir = e.key === fwd ? 1 : e.key === back ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      selectTab(tabs[(i + dir + tabs.length) % tabs.length], true);
    });
  });
  if (tabs.length) {
    const sync = () => moveInk(currentTab());
    addEventListener("resize", sync);
    document.fonts ? document.fonts.ready.then(sync) : sync();
    sync();
  }

  /* ---------- Testimonials ---------- */
  const voices = $$(".voice");
  const dots = $$(".voices__dots button");
  let vi = 0, vTimer;
  const showVoice = (n) => {
    vi = (n + voices.length) % voices.length;
    voices.forEach((v, i) => v.classList.toggle("is-active", i === vi));
    dots.forEach((d, i) => d.setAttribute("aria-selected", i === vi));
  };
  const startVoices = () => { if (!reduce) vTimer = setInterval(() => showVoice(vi + 1), 6500); };
  dots.forEach((d, i) => d.addEventListener("click", () => { clearInterval(vTimer); showVoice(i); startVoices(); }));
  startVoices();

  /* ---------- Gallery lightbox ---------- */
  const lb = $("#lightbox");
  const lbImg = $("img", lb), lbCap = $("figcaption", lb);
  const items = $$(".g");
  let li = 0, lastFocus;
  const openLb = (i) => {
    li = (i + items.length) % items.length;
    const it = items[li];
    lbImg.src = it.dataset.full;
    lbImg.alt = $("img", it).alt;
    lbCap.textContent = it.dataset.cap;
    if (lb.hidden) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden"; $(".lightbox__close", lb).focus(); }
  };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  items.forEach((it, i) => it.addEventListener("click", () => openLb(i)));
  $(".lightbox__close", lb).addEventListener("click", closeLb);
  $(".lightbox__prev", lb).addEventListener("click", () => openLb(li - 1));
  $(".lightbox__next", lb).addEventListener("click", () => openLb(li + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) { if (e.key === "Escape" && document.body.classList.contains("menu-open")) setMenu(false); return; }
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(isRtl() ? li + 1 : li - 1);
    if (e.key === "ArrowRight") openLb(isRtl() ? li - 1 : li + 1);
    if (e.key === "Tab") { // simple focus trap
      const f = $$("button", lb); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  const lbArrows = () => {
    // "Previous" sits on the reading-start side; its chevron points that way.
    $(".lightbox__prev", lb).textContent = isRtl() ? "›" : "‹";
    $(".lightbox__next", lb).textContent = isRtl() ? "‹" : "›";
  };
  lbArrows();

  /* ---------- Booking form ---------- */
  const form = $("#bookForm");
  const dateIn = $("#fDate"), timeIn = $("#fTime"), timeField = $("#timeField");
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = new Date();
  const max = new Date(); max.setDate(max.getDate() + 30);
  dateIn.min = iso(today);
  dateIn.max = iso(max);
  const dayOf = (v) => new Date(v + "T12:00").getDay(); // 0 = Sunday … 6 = Saturday
  const openDay = (v) => !!v && dayOf(v) !== 6 && v >= dateIn.min && v <= dateIn.max;

  // Open Sun–Thu 09:00–20:00, Fri 08:00–15:00: the last Friday slot is 14:00 and 08:00 is Friday-only.
  const timeProblem = () => {
    const tv = timeIn.value;
    if (!tv) return "pick";
    if (!dateIn.value || !openDay(dateIn.value)) return "";
    const fri = dayOf(dateIn.value) === 5;
    if (fri && tv > "14:00") return "fri";
    if (!fri && tv < "09:00") return "early";
    return "";
  };

  const validate = (el) => {
    const field = el.closest(".field");
    let ok = el.checkValidity();
    if (el === dateIn) ok = ok && openDay(el.value);
    if (el === timeIn) {
      const why = timeProblem();
      ok = !why;
      field.dataset.why = why;
    }
    field.classList.toggle("invalid", !ok);
    el.setAttribute("aria-invalid", !ok);
    return ok;
  };
  const fields = $$("input[required], select[required]", form);
  fields.forEach((el) => {
    el.addEventListener("blur", () => validate(el));
    // A dropdown choice is final, so check it right away; typed fields are rechecked live only once flagged.
    if (el.tagName === "SELECT") el.addEventListener("change", () => validate(el));
    else el.addEventListener("input", () => el.closest(".field").classList.contains("invalid") && validate(el));
  });
  // Changing the date can make an already-picked time valid or invalid.
  dateIn.addEventListener("change", () => { if (timeIn.value) validate(timeIn); });

  const done = $("#formDone");
  let booking = null;
  const renderDone = () => {
    if (!booking) return;
    const dateStr = new Date(booking.date + "T12:00").toLocaleDateString(t("locale"), { weekday: "long", day: "numeric", month: "long" });
    const svc = $(`#fService option[value="${booking.service}"]`).textContent;
    const barber = booking.barber === "any" ? "" : t("b." + booking.barber);
    $("#doneName").textContent = booking.name;
    $("#doneText").textContent = t("done")({ service: svc, barber, date: dateStr, time: booking.time });
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = fields.filter((el) => !validate(el));
    if (bad.length) { bad[0].focus(); return; }
    const data = new FormData(form);
    booking = {
      service: data.get("service"),
      barber: data.get("barber"),
      date: data.get("date"),
      time: data.get("time"),
      name: String(data.get("name")).trim().split(/\s+/)[0],
    };
    renderDone();
    done.hidden = false;
    $("#formAgain").focus();
  });
  $("#formAgain").addEventListener("click", () => {
    form.reset(); done.hidden = true; booking = null;
    $$(".field", form).forEach((f) => { f.classList.remove("invalid"); delete f.dataset.why; });
  });

  /* ---------- Language switch ---------- */
  document.addEventListener("langchange", () => {
    setMenu(document.body.classList.contains("menu-open"));
    $$("[data-count][data-counted]").forEach((el) => { el.textContent = el.dataset.count + (el.dataset.suffix || ""); });
    renderMinutes();
    lbArrows();
    if (!lb.hidden) { lbCap.textContent = items[li].dataset.cap; lbImg.alt = $("img", items[li]).alt; }
    renderDone();
    if (tabs.length) {
      const cur = currentTab();
      requestAnimationFrame(() => moveInk(cur));
      document.fonts && document.fonts.ready.then(() => moveInk(cur));
    }
  });
})();
