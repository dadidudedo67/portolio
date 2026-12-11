document.addEventListener("DOMContentLoaded", () => {

  gsap.registerPlugin(ScrollTrigger);

  /* =========================
     SMOOTH WHEEL SCROLL (HALUS & AMAN)
  ========================= */

  let isUnlocked = false;
  let targetScrollY = window.scrollY;
  let currentScrollY = window.scrollY;
  let isSmoothScrolling = false;
  let smoothRafId = null;

  function stepSmoothScroll() {
    if (!isUnlocked) {
      isSmoothScrolling = false;
      return;
    }

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    targetScrollY = Math.max(0, Math.min(maxScroll, targetScrollY));

    const diff = targetScrollY - currentScrollY;
    if (Math.abs(diff) < 0.6) {
      currentScrollY = targetScrollY;
      window.scrollTo(0, currentScrollY);
      isSmoothScrolling = false;
      return;
    }

    currentScrollY += diff * 0.11;
    window.scrollTo(0, currentScrollY);
    smoothRafId = requestAnimationFrame(stepSmoothScroll);
  }

  function animateScrollTo(yPos) {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    targetScrollY = Math.max(0, Math.min(maxScroll, yPos));
    currentScrollY = window.scrollY;
    if (!isSmoothScrolling) {
      isSmoothScrolling = true;
      cancelAnimationFrame(smoothRafId);
      smoothRafId = requestAnimationFrame(stepSmoothScroll);
    }
  }

  window.addEventListener("wheel", (e) => {
    if (!isUnlocked) return;
    if (e.ctrlKey) return;
    if (e.target.closest("#spiral-stage")) return;
    if (e.target.closest("#travel-stage")) return;
    if (e.target.closest("#orbit-stage .skill-detail-card")) return;

    e.preventDefault();

    let deltaY = e.deltaY;
    if (e.deltaMode === 1) deltaY *= 32;
    else if (e.deltaMode === 2) deltaY *= window.innerHeight;

    if (!isSmoothScrolling) {
      currentScrollY = window.scrollY;
      targetScrollY = currentScrollY;
    }

    targetScrollY += deltaY * 1.1;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    targetScrollY = Math.max(0, Math.min(maxScroll, targetScrollY));

    if (!isSmoothScrolling) {
      isSmoothScrolling = true;
      cancelAnimationFrame(smoothRafId);
      smoothRafId = requestAnimationFrame(stepSmoothScroll);
    }
  }, { passive: false });

  window.addEventListener("scroll", () => {
    if (!isSmoothScrolling) {
      currentScrollY = window.scrollY;
      targetScrollY = window.scrollY;
    }
    detectSectionOnScroll();
  }, { passive: true });

  /* =========================
     STARFIELD BACKGROUND
  ========================= */

  const starCanvas = document.getElementById("starfield-bg");
  if (starCanvas) {
    const ctx = starCanvas.getContext("2d");
    let stars = [];

    function resizeStars() {
      starCanvas.width = window.innerWidth;
      starCanvas.height = window.innerHeight;
      const count = Math.min(130, Math.floor((starCanvas.width * starCanvas.height) / 11000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * starCanvas.width,
        y: Math.random() * starCanvas.height,
        r: Math.random() * 1.45 + 0.35,
        alpha: Math.random() * 0.65 + 0.15,
        vy: Math.random() * 0.18 + 0.04,
        twinkle: (Math.random() - 0.5) * 0.012
      }));
    }

    function drawStars() {
      ctx.clearRect(0, 0, starCanvas.width, starCanvas.height);
      stars.forEach((s) => {
        s.y -= s.vy;
        s.alpha += s.twinkle;
        if (s.alpha > 0.85 || s.alpha < 0.12) s.twinkle *= -1;
        if (s.y < -4) {
          s.y = starCanvas.height + 4;
          s.x = Math.random() * starCanvas.width;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.08, Math.min(0.85, s.alpha))})`;
        ctx.fill();
      });
      requestAnimationFrame(drawStars);
    }

    resizeStars();
    window.addEventListener("resize", resizeStars);
    drawStars();
  }

  /* =========================
     TYPEWRITER DI SEMUA SECTION
  ========================= */

  function renderTypedText(el, fullText, accentWord) {
    if (!accentWord || !fullText.includes(accentWord)) {
      el.textContent = fullText;
      return;
    }

    const idx = fullText.indexOf(accentWord);
    const before = fullText.slice(0, idx);
    const match = fullText.slice(idx, idx + accentWord.length);
    const after = fullText.slice(idx + accentWord.length);

    el.innerHTML = "";
    if (before) el.appendChild(document.createTextNode(before));

    const span = document.createElement("span");
    span.className = "typed-accent";
    span.textContent = match;
    el.appendChild(span);

    if (after) el.appendChild(document.createTextNode(after));
  }

  const typedElements = document.querySelectorAll(".section-typed");

  typedElements.forEach((el) => {
    let texts = [];
    try {
      texts = JSON.parse(el.getAttribute("data-texts") || "[]");
    } catch {
      texts = [el.textContent.trim()];
    }
    if (!texts.length) return;

    const accentWord = el.getAttribute("data-accent") || "";
    let phraseIdx = 0;
    let charLen = 0;
    let deleting = false;

    function tick() {
      const currentPhrase = texts[phraseIdx];

      if (!deleting) {
        charLen++;
        renderTypedText(el, currentPhrase.slice(0, charLen), accentWord);

        if (charLen >= currentPhrase.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 75);
      } else {
        charLen--;
        renderTypedText(el, currentPhrase.slice(0, charLen), accentWord);

        if (charLen <= 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % texts.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 42);
      }
    }

    tick();
  });

  /* =========================
     PRELOADER & NAVBAR (AKURAT PER SECTION)
  ========================= */

  const counterEl = document.querySelector(".counter");
  const progressEl = document.querySelector(".progress-bar");
  const navLinks = document.querySelectorAll(".nav-links a");
  const brandLogoLink = document.querySelector(".brand-logo");
  const aboutCtaBtn = document.querySelector(".about-section .btn-primary");
  const sections = Array.from(document.querySelectorAll("section[id], footer[id]"));
  const count = { val: 0 };

  let manualLockId = null;
  let manualLockTimer = null;

  function setActiveNav(id) {
    if (!id) return;
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isMatch);
      link.classList.toggle("active", isMatch);
    });
  }

  function detectSectionOnScroll() {
    if (manualLockId) {
      setActiveNav(manualLockId);
      return;
    }

    const navPill = document.querySelector(".nav-pill");
    const navOffset = (navPill?.offsetHeight || 52) + 28;
    const scrollMarker = window.scrollY + navOffset + 60;

    const docHeight = document.documentElement.scrollHeight;
    if (window.scrollY + window.innerHeight >= docHeight - 16) {
      const lastId = sections[sections.length - 1]?.getAttribute("id");
      if (lastId) setActiveNav(lastId);
      return;
    }

    let matchedId = sections[0]?.getAttribute("id") || "home";
    for (const sec of sections) {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      if (scrollMarker >= top && scrollMarker < bottom) {
        matchedId = sec.getAttribute("id");
        break;
      }
    }

    setActiveNav(matchedId);
  }

  function scrollToSection(id) {
    const targetEl = document.getElementById(id);
    if (!targetEl) return;

    manualLockId = id;
    setActiveNav(id);

    clearTimeout(manualLockTimer);
    manualLockTimer = setTimeout(() => {
      manualLockId = null;
      detectSectionOnScroll();
    }, 900);

    const navPill = document.querySelector(".nav-pill");
    const navHeight = (navPill?.offsetHeight || 52) + 18;
    const targetTop = Math.max(0, targetEl.offsetTop - navHeight);

    animateScrollTo(targetTop);
  }

  window.addEventListener("resize", () => {
    targetScrollY = window.scrollY;
    currentScrollY = window.scrollY;
    detectSectionOnScroll();
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      e.preventDefault();
      const id = href.replace("#", "");
      scrollToSection(id);
    });
  });

  if (brandLogoLink) {
    brandLogoLink.addEventListener("click", (e) => {
      const href = brandLogoLink.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      e.preventDefault();
      scrollToSection(href.replace("#", ""));
    });
  }

  if (aboutCtaBtn) {
    aboutCtaBtn.addEventListener("click", (e) => {
      const href = aboutCtaBtn.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      e.preventDefault();
      scrollToSection(href.replace("#", ""));
    });
  }

  const timeline = gsap.timeline();

  timeline
    .to(count, {
      val: 100,
      duration: 1.8,
      ease: "power2.inOut",
      onUpdate: () => {
        const current = Math.floor(count.val);
        counterEl.textContent = current + "%";
        progressEl.style.width = current + "%";
      }
    })
    .to(".loader", {
      yPercent: -100,
      duration: 0.75,
      ease: "power4.inOut",
      delay: 0.1,
      onComplete: () => {
        document.body.style.overflowY = "auto";
        isUnlocked = true;
        currentScrollY = window.scrollY;
        targetScrollY = window.scrollY;
        detectSectionOnScroll();
        ScrollTrigger.refresh();
      }
    })
    .to(".navbar", {
      opacity: 1,
      duration: 0.45
    }, "-=0.25")
    .to(".subtitle", {
      opacity: 1,
      y: 0,
      duration: 0.55,
      ease: "power3.out"
    }, "-=0.3");

  /* =========================
     ABOUT PHOTO SPOTLIGHT LENS (SPIDER-MAN)
  ========================= */

  const aboutPhotoBox = document.querySelector(".main-center-box");
  if (aboutPhotoBox) {
    const LENS_RADIUS = 68;

    function updateLensPosition(clientX, clientY) {
      const rect = aboutPhotoBox.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

      aboutPhotoBox.style.setProperty("--lens-x", `${x}px`);
      aboutPhotoBox.style.setProperty("--lens-y", `${y}px`);
      aboutPhotoBox.style.setProperty("--lens-r", `${LENS_RADIUS}px`);
      aboutPhotoBox.classList.add("is-lensing");
    }

    aboutPhotoBox.addEventListener("pointerenter", (e) => {
      updateLensPosition(e.clientX, e.clientY);
    });

    aboutPhotoBox.addEventListener("pointermove", (e) => {
      updateLensPosition(e.clientX, e.clientY);
    });

    aboutPhotoBox.addEventListener("pointerleave", () => {
      aboutPhotoBox.classList.remove("is-lensing");
      aboutPhotoBox.style.setProperty("--lens-r", "0px");
    });
  }

  /* =========================
     DREAM TRAVEL — JAPAN (3D CORRIDOR)
     Ganti array `japanTravelPhotos` dengan foto-foto Jepang lu sendiri
  ========================= */

  const japanTravelPhotos = [
    {
      region: "TOKYO",
      title: "Shibuya & Neon Nights",
      caption: "Lampu jalan dan ritme kota malam Tokyo yang penuh energi.",
      image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1100&q=85"
    },
    {
      region: "KYOTO",
      title: "Fushimi Inari & Torii",
      caption: "Deretan gerbang merah klasik di jalur bukit Kyoto.",
      image: "https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=1100&q=85"
    },
    {
      region: "YAMANASHI",
      title: "Mount Fuji Horizon",
      caption: "Pemandangan Gunung Fuji dengan langit senja yang tenang.",
      image: "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=1100&q=85"
    },
    {
      region: "ARASHIYAMA",
      title: "Bamboo Grove",
      caption: "Jalur hutan bambu tinggi dengan cahaya alami yang lembut.",
      image: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1100&q=85"
    },
    {
      region: "TOKYO",
      title: "Old Alley & Lanterns",
      caption: "Gang kecil dengan lentera hangat dan suasana tradisional.",
      image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1100&q=85"
    },
    {
      region: "HOKKAIDO",
      title: "Quiet Winter & Rail",
      caption: "Suasana tenang dan lanskap perjalanan lintas musim di Jepang.",
      image: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1100&q=85"
    }
  ];

  const travelStage = document.getElementById("travel-stage");
  const travelDeck = document.getElementById("travel-deck");
  const travelRegionEl = document.getElementById("travel-region");
  const travelSpotTitleEl = document.getElementById("travel-spot-title");
  const travelSpotCaptionEl = document.getElementById("travel-spot-caption");
  const travelCounterEl = document.getElementById("travel-counter");
  const travelPrevBtn = document.getElementById("travel-prev");
  const travelNextBtn = document.getElementById("travel-next");

  if (travelStage && travelDeck && japanTravelPhotos.length > 0) {
    const totalTravel = japanTravelPhotos.length;
    const travelCards = [];

    let travelPos = 0; // posisi kontinu untuk animasi halus
    let targetTravelPos = 0;
    let activeTravelIdx = 0;

    let isTravelDown = false;
    let isTravelDragging = false;
    let travelStartX = 0;

    function syncTravelMeta(idx) {
      const normalized = ((idx % totalTravel) + totalTravel) % totalTravel;
      activeTravelIdx = normalized;
      const item = japanTravelPhotos[normalized];

      if (travelRegionEl) travelRegionEl.textContent = item.region;
      if (travelSpotTitleEl) travelSpotTitleEl.textContent = item.title;
      if (travelSpotCaptionEl) travelSpotCaptionEl.textContent = item.caption;
      if (travelCounterEl) {
        const cur = String(normalized + 1).padStart(2, "0");
        const tot = String(totalTravel).padStart(2, "0");
        travelCounterEl.textContent = `${cur} / ${tot}`;
      }

      travelCards.forEach((card, i) => {
        card.classList.toggle("is-active", i === normalized);
      });
    }

    function stepTravelTo(index) {
      const currentRound = Math.round(targetTravelPos / totalTravel);
      let candidate = currentRound * totalTravel + index;
      if (candidate - targetTravelPos > totalTravel / 2) candidate -= totalTravel;
      if (candidate - targetTravelPos < -totalTravel / 2) candidate += totalTravel;
      targetTravelPos = candidate;
    }

    japanTravelPhotos.forEach((photo, index) => {
      const card = document.createElement("div");
      card.className = "travel-card";
      card.innerHTML = `
        <img src="${photo.image}" alt="${photo.title}" loading="lazy">
        <div class="travel-card-bar">
          <span>${photo.region}</span>
          <strong>${photo.title}</strong>
        </div>
      `;

      card.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isTravelDragging) return;
        if (index === activeTravelIdx) {
          card.classList.toggle("is-expanded");
        } else {
          travelCards.forEach((c) => c.classList.remove("is-expanded"));
          stepTravelTo(index);
        }
      });

      travelDeck.appendChild(card);
      travelCards.push(card);
    });

    if (travelPrevBtn) {
      travelPrevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        travelCards.forEach((c) => c.classList.remove("is-expanded"));
        targetTravelPos -= 1;
      });
    }

    if (travelNextBtn) {
      travelNextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        travelCards.forEach((c) => c.classList.remove("is-expanded"));
        targetTravelPos += 1;
      });
    }

    travelStage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      isTravelDown = true;
      isTravelDragging = false;
      travelStartX = e.clientX;
    });

    window.addEventListener("pointermove", (e) => {
      if (!isTravelDown) return;
      const dx = e.clientX - travelStartX;
      if (Math.abs(dx) > 6) {
        isTravelDragging = true;
        travelCards.forEach((c) => c.classList.remove("is-expanded"));
      }
      targetTravelPos -= dx * 0.0042;
      travelStartX = e.clientX;
    });

    window.addEventListener("pointerup", () => {
      if (!isTravelDown) return;
      isTravelDown = false;
      // Snap lembut ke kartu terdekat saat lepas drag
      targetTravelPos = Math.round(targetTravelPos);
      setTimeout(() => {
        isTravelDragging = false;
      }, 50);
    });

    let wheelSnapTimer = null;
    travelStage.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        travelCards.forEach((c) => c.classList.remove("is-expanded"));
        const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        targetTravelPos += delta * 0.0022;

        clearTimeout(wheelSnapTimer);
        wheelSnapTimer = setTimeout(() => {
          targetTravelPos = Math.round(targetTravelPos);
        }, 160);
      },
      { passive: false }
    );

    function renderTravelDeck() {
      travelPos += (targetTravelPos - travelPos) * 0.1;

      const isMobile = window.innerWidth <= 600;

      let closestIdx = 0;
      let smallestOffset = Infinity;

      travelCards.forEach((card, i) => {
        // Jarak relatif melingkar dari posisi aktif
        let offset = (i - travelPos) % totalTravel;
        if (offset > totalTravel / 2) offset -= totalTravel;
        if (offset < -totalTravel / 2) offset += totalTravel;

        const absOff = Math.abs(offset);
        if (absOff < smallestOffset) {
          smallestOffset = absOff;
          closestIdx = i;
        }

        // Efek lorong 3D (ala Farline): foto digantung di satu garis
        // yang menjauh dari kamera. Scroll = maju, foto yang lewat memudar.
        const t = offset;
        const x = t * (isMobile ? 80 : 175) - (isMobile ? 0 : 70);
        const y = -t * (isMobile ? 6 : 12);
        const z = -t * (isMobile ? 260 : 380);
        const rotateY = -Math.sign(t) * Math.min(Math.abs(t), 1) * (isMobile ? 22 : 34);
        const opacity = t >= 0 ? Math.max(0, 1 - t * 0.38) : Math.max(0, 1 + t * 1.3);
        const dim = 1 - Math.min(Math.abs(t), 4) * 0.12;
        const zIndex = Math.round(100 - t * 10);
        const expandedScale = card.classList.contains("is-expanded") && absOff < 0.35 ? 1.1 : 1;

        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(1)}deg) scale(${expandedScale})`;
        card.style.opacity = opacity.toFixed(2);
        card.style.filter = `brightness(${dim.toFixed(2)})`;
        card.style.visibility = opacity <= 0.01 ? "hidden" : "visible";
        card.style.zIndex = zIndex;
      });

      if (closestIdx !== activeTravelIdx) {
        syncTravelMeta(closestIdx);
      }

      requestAnimationFrame(renderTravelDeck);
    }

    syncTravelMeta(0);
    renderTravelDeck();
  }

  /* =========================
     3D SPIRAL PROJECTS SYSTEM
  ========================= */

  const projectsData = [
    {
      title: "kuliner jepang",
      image: "img/kuliner.png",
      url: "https://dadidudedo67.github.io/kuliner-idoodeska/"
    },
    {
      title: "porto1",
      image: "img/porto1.png",
      url: "https://dadidudedo67.github.io/portofolio-idoo/"
    },
    {
      title: "porto2",
      image: "img/porto2.png",
      url: "https://dadidudedo67.github.io/portofolio-idoo2/"
    },
    {
      title: "porto3",
      image: "img/porto3.png",
      url: "https://dadidudedo67.github.io/portofolio-idoo3/"
    },
    {
      title: "coffe shop",
      image: "img/coffe.png",
      url: "https://dadidudedo67.github.io/coffeidodek/"
    },
    {
      title: "quiz kka",
      image: "img/quiz.png",
      url: "https://dadidudedo67.github.io/quiz-kka/"
    },
    {
      title: "portospecial",
      image: "img/portospecial.png",
      url: "https://dadidudedo67.github.io/portofolioido"
    }
  ];

  const spiralStage = document.getElementById("spiral-stage");
  const spiralWorld = document.getElementById("spiral-world");
  const spList = document.getElementById("sp-list");
  const pillEl = document.getElementById("project-pill");
  const pillThumb = document.getElementById("pill-thumb");
  const pillTitle = document.getElementById("pill-title");

  if (spiralStage && spiralWorld) {
    const total = projectsData.length;
    const cards = [];

    let pos = 0;
    let target = 0;
    let activeIndex = 0;
    let mx = 0;
    let my = 0;
    let sx = 0;
    let sy = 0;
    let hovering = false;
    let isPointerDown = false;
    let isDragging = false;
    let startX = 0;

    const wrap = (v) => ((v % total) + total) % total;
    const relPos = (i) => {
      let r = wrap(i - pos);
      if (r > total / 2) r -= total;
      return r;
    };

    function focusProject(index) {
      let r = wrap(index - target);
      if (r > total / 2) r -= total;
      target += r;
    }

    function setMode(mode) {
      spiralStage.classList.toggle("is-list", mode === "list");
      spiralStage.querySelectorAll(".sp-modes button").forEach((b) => {
        b.classList.toggle("on", b.dataset.mode === mode);
      });
    }

    spiralStage.querySelectorAll(".sp-modes button").forEach((b) => {
      b.addEventListener("click", () => setMode(b.dataset.mode));
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
    });

    projectsData.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "spiral-card";
      card.innerHTML = `<img src="${item.image}" alt="${item.title}" draggable="false">`;

      card.addEventListener("click", () => {
        if (isDragging) return;
        if (index === activeIndex && Math.abs(relPos(index)) < 0.6) {
          window.open(item.url, "_blank", "noopener,noreferrer");
        } else {
          focusProject(index);
        }
      });

      spiralWorld.appendChild(card);
      cards.push(card);

      const li = document.createElement("a");
      li.href = item.url;
      li.textContent = item.title;
      li.addEventListener("click", (e) => {
        e.preventDefault();
        focusProject(index);
        setMode("spiral");
      });
      spList.appendChild(li);
    });

    spiralStage.addEventListener("pointerdown", (e) => {
      isPointerDown = true;
      isDragging = false;
      startX = e.clientX;
    });

    window.addEventListener("pointermove", (e) => {
      const rect = spiralStage.getBoundingClientRect();
      mx = (e.clientX - rect.left) / rect.width - 0.5;
      my = (e.clientY - rect.top) / rect.height - 0.5;
      if (!isPointerDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) isDragging = true;
      target -= dx * 0.01;
      startX = e.clientX;
    });

    window.addEventListener("pointerup", () => {
      isPointerDown = false;
      setTimeout(() => {
        isDragging = false;
      }, 50);
    });

    spiralStage.addEventListener("mouseenter", () => (hovering = true));
    spiralStage.addEventListener("mouseleave", () => {
      hovering = false;
      mx = 0;
      my = 0;
    });

    spiralStage.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        target += e.deltaY * 0.004;
      },
      { passive: false }
    );

    function renderSpiral() {
      if (!hovering && !isPointerDown) target += 0.0025;
      pos += (target - pos) * 0.07;
      sx += (mx - sx) * 0.06;
      sy += (my - sy) * 0.06;

      const w = spiralStage.clientWidth;
      const R = Math.min(520, w * 0.42);
      const sc = Math.min(1, w / 900) * (w < 520 ? 0.78 : 1);

      spiralWorld.style.transform = `scale(${sc}) rotateY(${sx * -14}deg) rotateX(${sy * 10}deg)`;

      let front = 0;
      let best = Infinity;

      cards.forEach((card, i) => {
        const s = relPos(i);
        const k = Math.abs(s);
        const th = s * 0.6;
        const x = Math.sin(th) * R - s * 14;
        const y = s * 46;
        const z = (Math.cos(th) - 1) * R;
        const ry = -th * 48 + (s > 0 ? -10 : 10) * Math.min(1, k);
        const rz = s * 4;
        const scl = k < 0.5 ? 1.2 - k * 0.3 : Math.max(0.6, 1.05 - k * 0.13);

        card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scl})`;
        card.style.filter = k < 0.7 ? "none" : `blur(${Math.min(k * 1.3, 5).toFixed(1)}px)`;
        card.style.zIndex = Math.round(100 - k * 10);

        if (k < best) {
          best = k;
          front = i;
        }
      });

      if (front !== activeIndex) {
        activeIndex = front;
        cards.forEach((c, idx) => c.classList.toggle("is-front", idx === activeIndex));
        const currentItem = projectsData[activeIndex];
        pillTitle.textContent = currentItem.title;
        pillThumb.src = currentItem.image;
        pillEl.href = currentItem.url;
      }

      requestAnimationFrame(renderSpiral);
    }

    pillTitle.textContent = projectsData[0].title;
    pillThumb.src = projectsData[0].image;
    pillEl.href = projectsData[0].url;
    cards[0].classList.add("is-front");

    renderSpiral();
  }

  /* =========================
     3D ORBIT SKILLS + DETAIL PANEL
  ========================= */

  const skillsData = [
    {
      name: "HTML",
      short: "HTML5",
      category: "Struktur & Semantik Web",
      accent: "#e34f26",
      desc: "Digunakan untuk menyusun kerangka dasar halaman web, tata letak konten, formulir, dan struktur semantik yang rapi serta ramah SEO dan aksesibilitas."
    },
    {
      name: "CSS",
      short: "CSS3",
      category: "Styling & Layout Responsif",
      accent: "#2965f1",
      desc: "Mengatur tampilan visual website mulai dari warna, tipografi, grid/flexbox, animasi transisi, hingga penyesuaian tata letak responsif di layar desktop maupun HP."
    },
    {
      name: "Python",
      short: "PY",
      category: "Scripting, Backend & Otomatisasi",
      accent: "#f7c600",
      desc: "Bahasa pemrograman serbaguna yang sering dipakai untuk otomasi tugas, pengolahan data, scripting, hingga pengembangan logika backend dan API."
    },
    {
      name: "JavaScript",
      short: "JS",
      category: "Interaktivitas & Logika Frontend",
      accent: "#f7df1e",
      desc: "Menghidupkan halaman web dengan manipulasi DOM, animasi interaktif, validasi input, serta logika dinamis agar pengalaman pengguna terasa responsif."
    },
    {
      name: "Tailwind CSS",
      short: "TW",
      category: "Utility-First CSS Framework",
      accent: "#38bdf8",
      desc: "Mempercepat pembuatan antarmuka modern dan konsisten langsung melalui utility class sehingga desain komponen dan responsivitas bisa disusun lebih cepat."
    },
    {
      name: "PHP",
      short: "PHP",
      category: "Server-Side & Web Dinamis",
      accent: "#8892be",
      desc: "Digunakan untuk pemrosesan sisi server, pengelolaan data form, autentikasi, serta membangun website dinamis yang terhubung dengan database."
    },
    {
      name: "GitHub",
      short: "GIT",
      category: "Version Control & Kolaborasi",
      accent: "#ff9b1a",
      desc: "Platform untuk menyimpan riwayat perubahan kode (version control), mengelola branch, mencadangkan proyek, dan berkolaborasi dalam pengembangan web."
    },
    {
      name: "TypeScript",
      short: "TS",
      category: "Typed JavaScript & Skalabilitas",
      accent: "#3178c6",
      desc: "Superset JavaScript dengan sistem tipe data statis yang membantu mendeteksi error lebih awal serta menjaga kode tetap rapi pada proyek berskala besar."
    },
    {
      name: "Figma",
      short: "FIG",
      category: "UI/UX Design & Prototyping",
      accent: "#a259ff",
      desc: "Alat desain antarmuka untuk menyusun wireframe, design system, komponen visual, dan prototype interaktif sebelum masuk ke tahap pengembangan kode."
    }
  ];

  const orbitStage = document.getElementById("orbit-stage");
  const orbitWorld = document.getElementById("orbit-world");
  const detailModal = document.getElementById("skill-detail-modal");
  const detailCloseBtn = document.getElementById("skill-close-btn");
  const detailBadge = document.getElementById("skill-detail-badge");
  const detailCategory = document.getElementById("skill-detail-category");
  const detailTitle = document.getElementById("skill-detail-title");
  const detailDesc = document.getElementById("skill-detail-desc");

  function openSkillDetail(skill) {
    if (!detailModal) return;
    detailBadge.textContent = skill.short;
    detailBadge.style.borderColor = `${skill.accent}88`;
    detailBadge.style.color = skill.accent;
    detailCategory.textContent = skill.category;
    detailTitle.textContent = skill.name;
    detailDesc.textContent = skill.desc;
    detailModal.classList.add("is-open");
    detailModal.setAttribute("aria-hidden", "false");
  }

  function closeSkillDetail() {
    if (!detailModal) return;
    detailModal.classList.remove("is-open");
    detailModal.setAttribute("aria-hidden", "true");
  }

  if (detailCloseBtn) {
    detailCloseBtn.addEventListener("click", closeSkillDetail);
  }

  if (detailModal) {
    detailModal.addEventListener("click", (e) => {
      if (e.target === detailModal) {
        closeSkillDetail();
      }
    });
  }

  if (orbitStage && orbitWorld) {
    const totalSkills = skillsData.length;
    const step = (Math.PI * 2) / totalSkills;
    const nodes = [];

    let angle = 0;
    let vel = 0.012; // kecepatan putar (momentum)
    let isOrbitDown = false;
    let isOrbitDragging = false;
    let orbitStartX = 0;
    let hoverNode = false;
    let introT = 0;
    let tpx = 0;
    let tpy = 0;
    let px = 0;
    let py = 0;
    const idleSpeed = 0.0034;

    skillsData.forEach((skill, i) => {
      const node = document.createElement("div");
      node.className = "orbit-node";
      node.style.setProperty("--c", skill.accent);
      node.innerHTML = `
        <div class="orbit-icon-box" style="color:${skill.accent};">${skill.short}</div>
        <span class="orbit-label">${skill.name}</span>
      `;

      node.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isOrbitDragging) return;
        openSkillDetail(skill);
      });
      node.addEventListener("mouseenter", () => (hoverNode = true));
      node.addEventListener("mouseleave", () => (hoverNode = false));

      orbitWorld.appendChild(node);
      nodes.push(node);
    });

    orbitStage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target.closest(".skill-detail-card")) return;

      isOrbitDown = true;
      isOrbitDragging = false;
      orbitStartX = e.clientX;
    });

    window.addEventListener("pointermove", (e) => {
      const rect = orbitStage.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (inside) {
        tpx = (e.clientX - rect.left) / rect.width - 0.5;
        tpy = (e.clientY - rect.top) / rect.height - 0.5;
      }

      if (!isOrbitDown) return;
      const dx = e.clientX - orbitStartX;
      if (Math.abs(dx) > 6) isOrbitDragging = true;
      const d = -dx * 0.008; // arah ikon depan ngikut kursor
      angle += d;
      vel = d; // lepas drag = lanjut meluncur sesuai kecepatan
      orbitStartX = e.clientX;
    });

    window.addEventListener("pointerup", () => {
      isOrbitDown = false;
      setTimeout(() => {
        isOrbitDragging = false;
      }, 60);
    });

    orbitStage.addEventListener("mouseleave", () => {
      tpx = 0;
      tpy = 0;
      hoverNode = false;
    });

    function renderOrbit(time) {
      const t = (time || 0) / 1000;

      if (!isOrbitDown) {
        const goal = hoverNode ? idleSpeed * 0.15 : idleSpeed;
        vel += (goal - vel) * 0.03; // melambat halus ke kecepatan santai
        angle += vel;
      }

      introT = Math.min(1, introT + 0.018);
      const intro = 1 - Math.pow(1 - introT, 3);

      px += (tpx - px) * 0.06;
      py += (tpy - py) * 0.06;

      const isMobile = window.innerWidth <= 600;
      const rx = (isMobile ? 150 : Math.min(355, orbitStage.clientWidth * 0.37)) * intro;
      const ry = (isMobile ? 58 : 96) * intro;
      const rz = (isMobile ? 120 : 190) * intro;

      orbitStage.style.setProperty("--px", px.toFixed(3));
      orbitStage.style.setProperty("--py", py.toFixed(3));
      orbitWorld.style.transform = `rotateY(${(px * 12).toFixed(2)}deg) rotateX(${(-py * 8).toFixed(2)}deg)`;

      nodes.forEach((node, i) => {
        const a = angle + i * step;
        const depth = (Math.sin(a) + 1) * 0.5; // 0 = jauh, 1 = dekat
        const x = Math.cos(a) * rx;
        const bob = Math.sin(t * 1.3 + i * 1.7) * 6; // melayang pelan
        const y = Math.sin(a) * ry + bob - 8;
        const z = Math.sin(a) * rz;

        const scale = (0.66 + depth * 0.5) * (0.5 + intro * 0.5);
        const opacity = (0.35 + depth * 0.65) * intro;
        const blur = (1 - depth) * 1.6;

        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        node.style.opacity = opacity.toFixed(2);
        node.style.filter = blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : "none";
        node.style.zIndex = Math.round(10 + depth * 30);
        node.classList.toggle("is-front", depth > 0.82);
      });

      requestAnimationFrame(renderOrbit);
    }

    requestAnimationFrame(renderOrbit);
  }

  /* =========================
     CONTACT FORM -> WHATSAPP
  ========================= */

  const waForm = document.getElementById("wa-contact-form");
  if (waForm) {
    waForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("wa-name")?.value.trim() || "";
      const email = document.getElementById("wa-email")?.value.trim() || "";
      const subject = document.getElementById("wa-subject")?.value.trim() || "";
      const message = document.getElementById("wa-message")?.value.trim() || "";

      const lines = [
        "Halo Idoo, saya ingin menghubungi Anda.",
        name ? `Nama: ${name}` : "",
        email ? `Email: ${email}` : "",
        subject ? `Subject: ${subject}` : "",
        message ? `Pesan:\n${message}` : ""
      ].filter(Boolean);

      const waNumber = "6288905682258";
      const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join("\n"))}`;

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

});