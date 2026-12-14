(function () {
  "use strict";

  const cfg = window.SITE_CONFIG || {};

  /* ------------------------------------------------------------------------
     0. Fast Cinematic Scroll-Reveal, Subtle Statue Parallax & Count-Up
  ------------------------------------------------------------------------ */
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReduced) {
    document.documentElement.classList.add("js-motion");

    const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
    if (revealEls.length && "IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );

      revealEls.forEach((el) => revealObserver.observe(el));

      // Safety fallback: reveal anything already above viewport on fast flick scrolls
      const checkAboveFold = () => {
        const vh = window.innerHeight || 800;
        revealEls.forEach((el) => {
          if (!el.classList.contains("is-revealed")) {
            const rect = el.getBoundingClientRect();
            if (rect.top < vh * 0.96) {
              el.classList.add("is-revealed");
              revealObserver.unobserve(el);
            }
          }
        });
      };
      window.addEventListener("scroll", checkAboveFold, { passive: true });
      setTimeout(checkAboveFold, 120);
    } else {
      revealEls.forEach((el) => el.classList.add("is-revealed"));
    }

    // Crisp fast count-up for audience metrics (238 mil, 169 mil, 75 mil)
    const countEls = Array.from(document.querySelectorAll("[data-count-to]"));
    if (countEls.length && "IntersectionObserver" in window) {
      const countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            countObserver.unobserve(el);
            const target = parseInt(el.getAttribute("data-count-to") || "0", 10);
            const suffix = el.getAttribute("data-count-suffix") || "";
            const duration = 680;
            const start = performance.now();
            const tick = (now) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              el.textContent = Math.max(1, Math.round(target * eased)) + suffix;
              if (t < 1) requestAnimationFrame(tick);
              else el.textContent = target + suffix;
            };
            requestAnimationFrame(tick);
          });
        },
        { threshold: 0.25 }
      );
      countEls.forEach((el) => countObserver.observe(el));
    }

    // Ambient floating Roman-temple golden dust motes / subtle embers (60fps lightweight canvas)
    const emberCanvas = document.getElementById("ember-canvas");
    if (emberCanvas && emberCanvas.getContext) {
      const ctx = emberCanvas.getContext("2d");
      let width = 0;
      let height = 0;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let particles = [];
      let rafId = null;

      const palette = [
        [255, 244, 204], // champagne highlight
        [238, 216, 141], // forged gold
        [201, 154, 67]   // antique bronze
      ];

      function makeParticle(randomY) {
        const color = palette[Math.floor(Math.random() * palette.length)];
        const radius = 0.8 + Math.random() * 2.1;
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : height + 12 + Math.random() * 60,
          r: radius,
          vy: -(0.18 + Math.random() * 0.42),
          vx: (Math.random() - 0.5) * 0.2,
          swayAmp: 0.2 + Math.random() * 0.55,
          swaySpeed: 0.004 + Math.random() * 0.008,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: 0.22 + Math.random() * 0.46,
          pulseSpeed: 0.012 + Math.random() * 0.02,
          color: color
        };
      }

      function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        emberCanvas.width = Math.floor(width * dpr);
        emberCanvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = width < 640 ? 28 : 44;
        if (particles.length !== targetCount) {
          particles = Array.from({ length: targetCount }, () => makeParticle(true));
        }
      }

      let frame = 0;
      function drawEmbers() {
        frame += 1;
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.y += p.vy;
          p.x += p.vx + Math.sin(frame * p.swaySpeed + p.phase) * p.swayAmp;

          if (p.y < -16) {
            particles[i] = makeParticle(false);
            continue;
          }
          if (p.x < -12) p.x = width + 10;
          if (p.x > width + 12) p.x = -10;

          const twinkle = 0.65 + 0.35 * Math.sin(frame * p.pulseSpeed + p.phase);
          const alpha = p.baseAlpha * twinkle;
          const [r, g, b] = p.color;

          // Soft warm halo
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.8);
          grad.addColorStop(0, "rgba(" + r + "," + g + "," + b + "," + alpha.toFixed(3) + ")");
          grad.addColorStop(0.45, "rgba(" + r + "," + g + "," + b + "," + (alpha * 0.38).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = requestAnimationFrame(drawEmbers);
      }

      resizeCanvas();
      drawEmbers();
      window.addEventListener("resize", resizeCanvas, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!document.hidden && !rafId) {
          drawEmbers();
        }
      });
    }

    // Subtle GPU-accelerated scroll depth on Hero statue wrapper (composes cleanly with img breathe)
    const heroArtwork = document.querySelector(".hero-artwork-wrap");
    if (heroArtwork) {
      let ticking = false;
      const onScrollParallax = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY || 0;
          if (y > 4 && y < 780) {
            heroArtwork.style.transform = "translate3d(0, " + (y * 0.08).toFixed(1) + "px, 0)";
          } else if (y <= 4) {
            heroArtwork.style.transform = "";
          }
          ticking = false;
        });
      };
      window.addEventListener("scroll", onScrollParallax, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     1. Reading Progress Bar (Top 2px Forged Gold Line)
  ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("reading-progress");
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     2. Checkout URL + Automatic UTM / Source Passthrough to Hotmart
  ------------------------------------------------------------------------ */
  function buildCheckoutUrl() {
    const base = cfg.checkoutUrl || "https://pay.hotmart.com/M96069435G";
    try {
      const current = new URLSearchParams(window.location.search);
      const target = new URL(base);
      ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach((key) => {
        const val = current.get(key);
        if (val) target.searchParams.set(key, val);
      });
      if (!target.searchParams.get("src") && current.get("utm_source")) {
        target.searchParams.set("src", current.get("utm_source"));
      }
      return target.toString();
    } catch {
      return base;
    }
  }

  const checkoutUrl = buildCheckoutUrl();
  document.querySelectorAll("[data-checkout-link]").forEach((el) => {
    el.setAttribute("href", checkoutUrl);
  });

  if (cfg.youtubeUrl) {
    document.querySelectorAll("[data-youtube-link]").forEach((el) => {
      el.setAttribute("href", cfg.youtubeUrl);
    });
  }

  if (cfg.priceCash) {
    document.querySelectorAll("[data-price-cash], [data-price-cash-inline]").forEach((el) => {
      el.textContent = cfg.priceCash;
    });
  }
  if (cfg.priceOriginal) {
    document.querySelectorAll("[data-price-original]").forEach((el) => {
      el.textContent = cfg.priceOriginal;
    });
  }

  // Optional VSL Player (only renders if cfg.vslEmbedUrl is provided)
  if (cfg.vslEmbedUrl) {
    const vslSlot = document.getElementById("hero-vsl-slot");
    const vslMount = document.getElementById("hero-vsl-mount");
    if (vslSlot && vslMount) {
      const iframe = document.createElement("iframe");
      iframe.src = cfg.vslEmbedUrl;
      iframe.title = "Presentación — Manual del Estoicismo Para Una Vida Moderna";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      vslMount.appendChild(iframe);
      vslSlot.classList.add("is-active");
    }
  }

  if (cfg.supportEmail) {
    const supportLine = document.getElementById("support-line");
    const privacyContact = document.getElementById("privacy-contact");
    if (supportLine) {
      supportLine.innerHTML =
        'Soporte al comprador: <a href="mailto:' +
        cfg.supportEmail +
        '" style="color:#fae8ab;text-decoration:underline;">' +
        cfg.supportEmail +
        "</a> · Reembolsos garantizados por Hotmart.";
    }
    if (privacyContact) {
      privacyContact.textContent =
        "Para consultas o solicitudes sobre tu compra o datos personales, escríbenos a " +
        cfg.supportEmail +
        " o comunícate con la Central de Compradores de Hotmart.";
    }
  }

  /* ------------------------------------------------------------------------
     3. Interactive "Mira el Manual por Dentro" (5 Real Pages)
  ------------------------------------------------------------------------ */
  const previewPages = [
    {
      metaLeft: "Capítulo 2 · La Dicotomía del Control",
      metaRight: "Pág. 17–18 de 48",
      html: `
        <h3 class="manuscript-title">Lo que depende de ti (y lo que no)</h3>
        <blockquote class="manuscript-quote">
          “Algunas cosas dependen de nosotros, otras no. Dependen de nosotros nuestras opiniones, impulsos, deseos y aversiones. No dependen el cuerpo, los bienes, la reputación ni los cargos.” — Epicteto
        </blockquote>
        <div class="ms-grid-2">
          <div class="ms-box-gold">
            <h4>Depende de ti</h4>
            <ul class="ms-list">
              <li>Tus opiniones y juicios</li>
              <li>Tus decisiones y tus valores</li>
              <li>Tus actitudes y tu esfuerzo</li>
            </ul>
          </div>
          <div class="ms-box-dark">
            <h4>NO depende de ti</h4>
            <ul class="ms-list">
              <li>Lo que otros piensan o hacen</li>
              <li>El pasado, el futuro y el resultado final</li>
              <li>El tráfico, la economía, el clima y la muerte</li>
            </ul>
          </div>
        </div>
        <div class="ms-callout">
          Vuelve a mirar la segunda lista. <strong>Casi todo lo que te quita el sueño está ahí.</strong> La dicotomía devuelve tu poder al único lugar donde realmente vive: dentro de ti.
        </div>
      `
    },
    {
      metaLeft: "Capítulo 2 · Herramienta Práctica",
      metaRight: "Pág. 22 de 48",
      html: `
        <h3 class="manuscript-title">El ejercicio de los 60 segundos</h3>
        <p style="margin:0 0 12px; color:#c8c4bc; font-size:0.92rem;">Cuando algo salga mal, hazte estas tres preguntas, en este orden. Toma menos de un minuto:</p>
        <div class="ms-grid-3">
          <div class="ms-step">
            <span class="ms-num">1</span>
            <h4>¿Esto depende de mí?</h4>
            <p>Si la respuesta es no, suéltalo. No vale tu energía ni tu mañana arruinada. Si es sí, pasa a la siguiente.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">2</span>
            <h4>¿Qué puedo hacer?</h4>
            <p>No filosofes ni rumies. Anota una, dos o tres acciones concretas que puedas ejecutar hoy, con lo que tienes.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">3</span>
            <h4>¿Lo voy a hacer o no?</h4>
            <p>Si lo harás, hazlo. Si no, deja de pensarlo. Rumiar sobre algo que decidiste no hacer es desgaste sin solución.</p>
          </div>
        </div>
        <div class="ms-callout">
          Parece demasiado simple. Lo es. Y exactamente por eso funciona: separa el problema real del torbellino mental.
        </div>
      `
    },
    {
      metaLeft: "Capítulo 3 · Domando la Mente",
      metaRight: "Pág. 25 de 48",
      html: `
        <h3 class="manuscript-title">Emoción bruta vs. juicio</h3>
        <blockquote class="manuscript-quote">
          “Suprime el juicio y desaparece el ‘he sido herido’. Suprime el ‘he sido herido’ y desaparece la herida.” — Marco Aurelio
        </blockquote>
        <div class="ms-grid-2">
          <div class="ms-box-dark">
            <h4>1. Ocurre el evento</h4>
            <p style="margin:0; font-size:0.88rem; color:#c8c4bc;">Alguien te critica o te provoca. En la práctica, son solo sonidos y palabras.</p>
          </div>
          <div class="ms-box-dark">
            <h4>2. Reacción automática</h4>
            <p style="margin:0; font-size:0.88rem; color:#c8c4bc;">El corazón se acelera, el cuerpo se tensa. Es biológico — no puedes evitarlo.</p>
          </div>
          <div class="ms-box-gold">
            <h4>3. El Juicio (aquí ocurre el entrenamiento)</h4>
            <p style="margin:0; font-size:0.88rem; color:#f3e8ce;">“Esta persona me faltó el respeto.” Es en ese breve intervalo donde el estoico toma el mando.</p>
          </div>
          <div class="ms-box-dark">
            <h4>4. Respuesta elegida</h4>
            <p style="margin:0; font-size:0.88rem; color:#c8c4bc;">En lugar de explotar en piloto automático, decides con firmeza y lucidez.</p>
          </div>
        </div>
      `
    },
    {
      metaLeft: "Capítulo 3 · Base Histórica y Científica",
      metaRight: "Pág. 28 de 48",
      html: `
        <h3 class="manuscript-title">Cuando el estoicismo se encuentra con la psicología</h3>
        <p style="margin:0 0 12px; color:#c8c4bc; font-size:0.92rem;">La psicología cognitiva moderna nació literalmente de la lectura de los estoicos:</p>
        <div class="ms-grid-3">
          <div class="ms-step">
            <span class="ms-num">I</span>
            <h4>Epicteto (50 d.C.)</h4>
            <p>Identificó que el sufrimiento nace de nuestra opinión sobre los hechos, no de los hechos en sí.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">II</span>
            <h4>Albert Ellis (1950s)</h4>
            <p>Leyendo a Epicteto, fundó la Terapia Racional Emotiva enfocada en resultados prácticos en el presente.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">III</span>
            <h4>Aaron Beck (TCC)</h4>
            <p>Desarrolló la Terapia Cognitivo-Conductual — hoy el estándar mundial respaldado por miles de estudios.</p>
          </div>
        </div>
        <div class="ms-callout">
          Dos mil años antes de la neurociencia moderna, los estoicos observaron su propia mente con precisión quirúrgica. Y acertaron.
        </div>
      `
    },
    {
      metaLeft: "Capítulo 6 · La Práctica Diaria",
      metaRight: "Pág. 43 de 48",
      html: `
        <h3 class="manuscript-title">La mañana estoica (5 minutos)</h3>
        <p style="margin:0 0 12px; color:#c8c4bc; font-size:0.92rem;">Antes de tomar el celular y dejar que el mundo invada tu mente, Marco Aurelio se preparaba pensando en tres cosas:</p>
        <div class="ms-grid-3">
          <div class="ms-step">
            <span class="ms-num">1</span>
            <h4>El día que comienza</h4>
            <p>“Hoy encontraré gente difícil e imprevistos. Está bien. Estoy preparado.” Anticipas el caos antes de que llegue.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">2</span>
            <h4>Las tareas reales</h4>
            <p>“¿Qué forma parte de una vida bien vivida hoy y qué es solo distracción?” Defines tu rumbo antes que el día.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">3</span>
            <h4>El hecho de estar vivo</h4>
            <p>“Desperté. Otros no lo hicieron. Este día es un regalo; no lo desperdiciaré quejándome.”</p>
          </div>
        </div>
        <div class="ms-callout">
          Cinco minutos antes de las noticias. Cinco minutos para posicionarte antes de que el día te posicione a ti.
        </div>
      `
    }
  ];

  let activeIdx = 0;
  const stage = document.getElementById("preview-stage");
  const tabs = document.querySelectorAll(".preview-tab");
  const counter = document.getElementById("preview-counter");
  const prevBtn = document.getElementById("prev-page-btn");
  const nextBtn = document.getElementById("next-page-btn");

  function showPreview(index) {
    activeIdx = (index + previewPages.length) % previewPages.length;
    const item = previewPages[activeIdx];
    if (stage) {
      stage.innerHTML =
        '<div class="manuscript-meta"><span>' +
        item.metaLeft +
        "</span><span>" +
        item.metaRight +
        "</span></div>" +
        item.html;
    }
    tabs.forEach((tab, i) => {
      const active = i === activeIdx;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (counter) {
      counter.textContent = "Vista previa " + (activeIdx + 1) + " de " + previewPages.length;
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      showPreview(parseInt(tab.getAttribute("data-page") || "0", 10));
    });
  });
  if (prevBtn) prevBtn.addEventListener("click", () => showPreview(activeIdx - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => showPreview(activeIdx + 1));

  /* ------------------------------------------------------------------------
     4. Accordions (Chapters & Warm Parchment FAQ)
  ------------------------------------------------------------------------ */
  document.querySelectorAll(".chapter-trigger, .faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const parent = trigger.parentElement;
      if (!parent) return;
      const open = parent.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ------------------------------------------------------------------------
     5. Legal Modals
  ------------------------------------------------------------------------ */
  function closeModals() {
    document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => m.classList.remove("is-open"));
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = document.getElementById("modal-" + btn.getAttribute("data-open-modal"));
      if (modal) {
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
      }
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => btn.addEventListener("click", closeModals));
  document.querySelectorAll(".modal-backdrop").forEach((b) => {
    b.addEventListener("click", (e) => {
      if (e.target === b) closeModals();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModals();
  });

  /* ------------------------------------------------------------------------
     6. Smart Sticky Bottom Dock (Hidden over Hero, Offer, and Footer)
  ------------------------------------------------------------------------ */
  const dock = document.getElementById("sticky-dock");
  const hero = document.getElementById("hero");
  const offer = document.getElementById("oferta");
  const footer = document.getElementById("footer");

  if (dock && hero && "IntersectionObserver" in window) {
    let heroOn = true;
    let offerOn = false;
    let footerOn = false;

    const syncDock = () => {
      const show = !heroOn && !offerOn && !footerOn;
      dock.classList.toggle("is-visible", show);
      dock.setAttribute("aria-hidden", show ? "false" : "true");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === hero) heroOn = entry.isIntersecting;
          if (entry.target === offer) offerOn = entry.isIntersecting;
          if (entry.target === footer) footerOn = entry.isIntersecting;
        });
        syncDock();
      },
      { threshold: 0.1 }
    );

    observer.observe(hero);
    if (offer) observer.observe(offer);
    if (footer) observer.observe(footer);
  }

  /* ------------------------------------------------------------------------
     7. Optional Free Analytics (Microsoft Clarity & Meta Pixel)
  ------------------------------------------------------------------------ */
  if (cfg.clarityProjectId) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r);
      t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", cfg.clarityProjectId);
  }

  if (cfg.metaPixelId) {
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", cfg.metaPixelId);
    window.fbq("track", "PageView");
    document.querySelectorAll("[data-checkout-link]").forEach((el) => {
      el.addEventListener("click", () => {
        if (window.fbq) window.fbq("track", "InitiateCheckout", { value: 5.99, currency: "USD" });
      });
    });
  }
})();
