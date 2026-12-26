(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const cap = (t) => Math.max(0, Math.min(1, t));
  const animate = (element, frames, duration = 540) => {
    if (motion.matches || !element) return;
    element
      .getAnimations()
      .filter((a) => !a.animationName)
      .forEach((a) => a.cancel());
    element.animate(frames, {
      easing: "cubic-bezier(.22,.75,.18,1)",
      duration,
    });
  };
  const cross = (el) =>
    animate(
      el,
      [
        { opacity: 0.4, transform: "translateY(9px)" },
        { opacity: 1, transform: "none" },
      ],
      400,
    );
  function bindSwipe(el, advance) {
    let x, y;
    el.addEventListener(
      "touchstart",
      (e) => {
        x = e.touches[0].clientX;
        y = e.touches[0].clientY;
      },
      { passive: true },
    );
    el.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - x,
          dy = e.changedTouches[0].clientY - y;
        if (
          Math.abs(dx) > 55 &&
          Math.abs(dx) > Math.abs(dy) * 1.7 &&
          e.changedTouches[0].clientX > 0
        )
          advance(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
  }
  const heroEl = $("#hero"),
    moments = all(".moment"),
    shots = all(".day-shot"),
    ticks = all(".hours a");
  let hour = -1;
  function selectHour(i) {
    if (i === hour) return;
    hour = i;
    shots.forEach((s, j) => {
      s.classList.toggle("selected", i === j);
      s.setAttribute("aria-hidden", j !== i);
    });
    ticks.forEach((s, j) => s.setAttribute("aria-current", i === j));
    moments.forEach((s, j) => s.classList.toggle("lit", i === j));
    const [hr, min] = hours[i][0].split(":").map(Number);
    $("#hh").style.transform = "rotate(" + (hr * 30 + min * 0.5) + "deg)";
    $("#mm").style.transform = "rotate(" + [0, 180, 360, 600][i] + "deg)";
  }
  if (heroEl) {
    const photos = all(".landscape"),
      caption = $(".view-name span");
    let index = 0;
    async function loadSlide(i) {
      const el = photos[i];
      if (!el.firstChild)
        el.innerHTML = frame(series[i][0], "", "max(100vw,178vh)", true);
      const image = el.querySelector("img");
      try {
        await image.decode();
      } catch {
        return image.naturalWidth > 0;
      }
      return true;
    }
    const after = () => (index + 1) % photos.length;
    sequence(
      heroEl,
      $("#gallery-control"),
      4200,
      () => loadSlide(after()),
      async (valid) => {
        const i = after();
        if (!(await loadSlide(i)) || !valid()) return;
        const prev = photos[index],
          next = photos[i];
        index = i;
        prev.classList.replace("current", "outgoing");
        next.classList.add("current");
        caption.textContent = series[i].slice(1).join(" · ");
        cross(caption);
        if (!motion.matches) {
          const transition = next.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 850,
            easing: "ease-in-out",
          });
          transition.onfinish = () => prev.classList.remove("outgoing");
        } else prev.classList.remove("outgoing");
      },
    );
    ticks.forEach(
      (a, i) =>
        (a.onclick = (e) => {
          e.preventDefault();
          const pos = moments[i].getBoundingClientRect(),
            s = $(".day-stage").offsetHeight;
          const fromTop =
            innerWidth <= 820 && innerHeight > 560
              ? s + (innerHeight - s - pos.height) / 2
              : (innerHeight - pos.height) / 2;
          window.scrollTo({
            top: scrollY + pos.top - fromTop,
            behavior: motion.matches ? "instant" : "smooth",
          });
        }),
    );
    selectHour(0);
  }
  if (page === "about") {
    const cities = all("[data-city]"),
      plate = $(".city-panorama"),
      names = $(".city-name"),
      story = $(".city-text");
    let currentCity = -1,
      revision = 0;
    async function selectCity(i) {
      const next = (i + cities.length) % cities.length;
      if (next === currentCity) return;
      const serial = ++revision;
      const [name, zh, title, body, key] = cityViews[next];
      const first = currentCity === -1;
      currentCity = next;
      cities.forEach((btn, j) => btn.setAttribute("aria-pressed", j === next));
      names.textContent = zh;
      story.querySelector("h2").textContent = title;
      story.querySelector("p").textContent = body;
      if (first) return;
      cross(names);
      cross(story.firstElementChild);
      const temp = document.createElement("div");
      temp.innerHTML = frame(key, "", "max(100vw, 111vh)", true);
      const pic = temp.firstElementChild;
      try {
        await pic.decode();
      } catch {
        return;
      }
      if (serial !== revision) return;
      plate.append(pic);
      animate(
        pic,
        [
          { opacity: 0, transform: "scale(1.055)" },
          { opacity: 1, transform: "none" },
        ],
        830,
      );
      setTimeout(() => {
        if (plate.lastElementChild === pic) plate.replaceChildren(pic);
      }, 850);
    }
    cities.forEach((b, i) => {
      b.onclick = () => selectCity(i);
    });
    bindSwipe($("#hangzhou"), (d) => selectCity(currentCity + d));
    selectCity(0);
    const ctrl = document.createElement("button");
    ctrl.className = "ambient";
    ctrl.dataset.subject = "Hangzhou views";
    $(".city-tabbar").appendChild(ctrl);
    const views = sequence($("#hangzhou"), ctrl, 7400, null, () =>
      selectCity(currentCity + 1),
    );
    cities.forEach((b) => b.addEventListener("click", views.pause));
  }

  const head = null;
  const scroller = $(".scenery"),
    introEl = $("#intro"),
    field = $(".field"),
    inset = $(".pair-inset"),
    mainPair = $(".pair-main"),
    dayStage = $(".day-stage");
  const staticDay = matchMedia(
    "(max-height:560px), (prefers-reduced-motion: reduce)",
  );
  if (heroEl)
    moments.forEach((m, i) => {
      m.insertAdjacentHTML(
        "afterbegin",
        `<div class="inline-moment">${frame(hours[i][1])}</div>`,
      );
    });
  function scrollScene() {
    scheduled = false;
    const h = innerHeight,
      top = scrollY;
    const cover = head || heroEl;
    const coverHeight = cover?.offsetHeight;
    const school = mainPair?.getBoundingClientRect();

    let nearest = -1,
      dist = Infinity;
    if (dayStage && !staticDay.matches) {
      const line =
        innerWidth <= 820 ? (h + dayStage.offsetHeight) * 0.5 : h * 0.5;
      for (let i = 0; i < moments.length; i++) {
        const rect = moments[i].getBoundingClientRect(),
          d = Math.abs(rect.top + rect.height * 0.5 - line);
        if (d < dist) {
          nearest = i;
          dist = d;
        }
      }
    }
    if (nearest >= 0) selectHour(nearest);
    if (motion.matches) return;
    if (cover && top <= coverHeight + 100) {
      const t = cap(top / coverHeight);
      if (heroEl) {
        scroller.style.transform = `translateY(${top * 0.24}px) scale(${1 + t * 0.055})`;
        introEl.style.opacity = cap(1 - t * 1.7);
        introEl.style.translate = "0 " + top * 0.11 + "px";
      } else
        head.querySelector("img").style.transform =
          `translateY(${top * 0.22}px) scale(${1.02 + t * 0.08})`;
    }
    if (school && school.top < h && school.bottom > 0) {
      const progress = cap((h - school.top) / (h + school.height));
      inset.style.translate = "0 " + (26 - progress * 60) + "px";
      mainPair.querySelector("img").style.transform =
        "scale(" + (1.15 - progress * 0.15) + ")";
    }
  }
  let scheduled = false;
  function requestScene() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(scrollScene);
    }
  }
  if (head || heroEl) {
    addEventListener("scroll", requestScene, { passive: true });
    addEventListener("resize", requestScene);
    document.fonts.ready.then(requestScene);
    requestScene();
    motion.addEventListener("change", () => {
      [
        scroller,
        introEl,
        field,
        inset,
        head?.querySelector("img"),
        mainPair?.querySelector("img"),
      ].forEach((e) => e?.removeAttribute("style"));
      requestScene();
    });
  }
  // Reveal once on entry. If observers are unavailable, the unmodified content stays visible.
  const observe = all(
    ".duo>div,.duo>img,.welcome-text,.album-head,.research-window>div:nth-child(2),.planner-heading,.apply>div,.more,.day-stamp,.moment>div:last-child,.filters,.placeList",
  );
  if ("IntersectionObserver" in window && !motion.matches) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          io.unobserve(el);
          if (el.closest(".moment") && el.getBoundingClientRect().top < 0)
            return;
          if (el.matches("img,.pair-main,.pair-inset"))
            animate(
              el,
              [{ clipPath: "inset(12% 0 70% 0)" }, { clipPath: "inset(0)" }],
              950,
            );
          else if (el.querySelector("h2,h3"))
            Array.from(el.children).forEach((child, i) => {
              if (!motion.matches)
                child.animate(
                  [
                    { opacity: 0.12, transform: "translateY(25px)" },
                    { opacity: 1, transform: "none" },
                  ],
                  {
                    duration: 680,
                    easing: "cubic-bezier(.15,.78,.25,1)",
                    delay: Math.min(i, 4) * 48,
                    fill: "backwards",
                  },
                );
            });
          else cross(el);
        }),
      { rootMargin: "0px 0px -4% 0px", threshold: 0.05 },
    );
    observe.forEach((e) => io.observe(e));
  }
  if (page === "admissions") {
    new MutationObserver(() => cross($(".plan-content"))).observe(
      $("#route-picture"),
      { childList: true },
    );
  }
  if (page === "programs") {
    $("#results").addEventListener(
      "toggle",
      (e) => {
        if (e.target.open) cross(e.target.querySelector(".info"));
      },
      true,
    );
  }
  // Photo journal and image viewer use the same ordered list during a session.
  let list = album?.[1] || [],
    pos = 0;
  const reel = $(".reel"),
    grid = $("#prints");
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-plate]");
    if (btn) {
      list = all("[data-plate]").map((b) => b.dataset.plate);
      zoom(list.indexOf(btn.dataset.plate));
    }
  });
  const zoom = (i) => {
    if (!list.length) return;
    const opening = !dialog.classList.contains("zoom");
    pos = (i + list.length) % list.length;
    if (opening) {
      dialog.classList.add("zoom");
      dialog.setAttribute("aria-label", "Photo viewer");
      show(
        `<button id="enlarge" aria-label="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7.6"/><path d="m16 16 6 6 M6 10h8"/><path class="vertical" d="M10 6v8"/></svg></button><div class="full-view"></div><div class="light-controls"><button class="circle prevPhoto" aria-label="Previous photo">${icon("next")}</button><div class="light-copy" aria-live="polite"></div><button class="circle nextPhoto" aria-label="Next photo">${icon("next")}</button></div>`,
      );
      $("#panel .prevPhoto").onclick = () => zoom(pos - 1);
      $("#panel .nextPhoto").onclick = () => zoom(pos + 1);
      bindSwipe($(".full-view"), (d) => {
        if (!$(".full-view").classList.contains("magnified")) zoom(pos + d);
      });
      $("#enlarge").onclick = () => $(".full-view").click();
      $(".full-view").onclick = (e) => {
        const area = e.currentTarget,
          pic = area.querySelector("img");
        if (!pic || !pic.complete) return;
        const s = area.getBoundingClientRect();
        const scale = Math.min(
          1,
          s.width / pic.naturalWidth,
          s.height / pic.naturalHeight,
        );
        if (scale >= 0.98 && !area.classList.contains("magnified")) return;
        const u =
            e.detail === 0
              ? 0.5
              : cap(
                  0.5 +
                    (e.clientX - s.x - s.width * 0.5) /
                      (scale * pic.naturalWidth),
                ),
          v =
            e.detail === 0
              ? 0.5
              : cap(
                  0.5 +
                    (e.clientY - s.y - s.height * 0.5) /
                      (scale * pic.naturalHeight),
                );
        if (area.classList.toggle("magnified")) {
          pic.style.width =
            Math.min(pic.naturalWidth, scale * pic.naturalWidth * 2.7) + "px";
          area.scrollTo({
            left: area.scrollWidth * u - s.width * 0.5,
            top: area.scrollHeight * v - s.height * 0.5,
            behavior: "instant",
          });
        } else pic.style.width = "";
        $("#enlarge").setAttribute(
          "aria-label",
          area.classList.contains("magnified") ? "Zoom out" : "Zoom in",
        );
      };
    }
    const key = list[pos],
      m = archive[key],
      viewer = $(".full-view");
    viewer.classList.remove("magnified");
    $("#enlarge").setAttribute("aria-label", "Zoom in");
    $("#enlarge").hidden =
      m.w <= viewer.clientWidth && m.h <= viewer.clientHeight;
    viewer.classList.toggle("native-size", $("#enlarge").hidden);
    viewer.innerHTML = `<img src="assets/${key}.webp" style="max-width:${m.w}px" alt="${escapeText(m.alt)}">`;
    $(".light-copy").innerHTML =
      `<div>${escapeText(m.title)} &nbsp; · &nbsp; ${pos + 1} / ${list.length}</div><a target="_blank" rel="noopener" href="${escapeText(m.source)}">${escapeText(m.credit)} ↗</a>`;
    if (m.license) $(".light-copy").insertAdjacentHTML("beforeend", ` · <a href="${escapeText(m.licenseURL)}" target="_blank" rel="noopener">${escapeText(m.license)}</a>`);
    animate(
      viewer,
      [
        { opacity: 0, transform: "scale(.985)" },
        { opacity: 1, transform: "none" },
      ],
      390,
    );
  };
  dialog.addEventListener("close", () => {
    dialog.classList.remove("zoom", "contents-menu");
    dialog.setAttribute("aria-label", "Details");
    $("#panel").replaceChildren();
  });
  dialog.addEventListener("keydown", (e) => {
    if (
      dialog.classList.contains("zoom") &&
      ["ArrowLeft", "ArrowRight"].includes(e.key)
    ) {
      e.preventDefault();
      const large = $(".full-view.magnified");
      if (large)
        large.scrollBy({ left: (e.key === "ArrowLeft" ? -1 : 1) * 180 });
      else zoom(pos + (e.key === "ArrowLeft" ? -1 : 1));
    }
  });
  if (reel) {
    const items = all(".still");
    const move = (step) => {
      const base = items[1].offsetLeft - items[0].offsetLeft;
      let x = reel.scrollLeft + step * base;
      if (
        step > 0 &&
        reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 4
      )
        x = 0;
      if (step < 0 && reel.scrollLeft < 4) x = reel.scrollWidth;
      reel.scrollTo({ left: x });
    };
    $(".prevPhoto").onclick = () => move(-1);
    $(".nextPhoto").onclick = () => move(1);
    const progress = () => {
      $(".position span").style.transform =
        "scaleX(" +
        (reel.scrollLeft + reel.clientWidth) / reel.scrollWidth +
        ")";
    };
    reel.addEventListener("scroll", progress, { passive: true });
    window.addEventListener("resize", progress);
    progress();
    let down,
      scrolled = false;
    reel.addEventListener("pointerdown", (e) => {
      scrolled = false;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = [e.clientX, reel.scrollLeft];
    });
    reel.addEventListener("dragstart", (e) => e.preventDefault());
    reel.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - down[0];
      if (Math.abs(dx) > 6) {
        scrolled = true;
        reel.setPointerCapture(e.pointerId);
        reel.classList.add("dragging");
      }
      if (scrolled) reel.scrollLeft = down[1] - dx;
    });
    const end = () => {
      down = null;
      reel.classList.remove("dragging");
    };
    window.addEventListener("pointerup", end);
    reel.addEventListener("pointercancel", end);
    reel.addEventListener(
      "click",
      (e) => {
        if (scrolled && e.detail > 0) {
          e.stopPropagation();
          scrolled = false;
        }
      },
      true,
    );
  }
  if (grid) {
    const topics = all("[data-topic]");
    const first = [
      "commons-16", "commons-8", "commons-3", "commons-13",
      "atlas-drum",
      "atlas-orchard",
      "atlas-board",
      "atlas-runners",
      "atlas-gallery",
      "atlas-mic",
      "atlas-mentor",
      "atlas-dinner",
      "atlas-red",
      "campus-clock",
      "campus-friends",
      "city-teahouse",
      "campus-zijingang",
      "city-lotus",
      "campus-paper",
      "study-fluorescence",
      "campus-twilight",
      "city-garden",
      "campus-picnic",
      "city-road",
      "study-reading",
      "campus-tulips",
      "campus-mentor",
      "study-microscope",
      "campus-nightfall",
      "zibs7",
      "city-terraces",
    ];
    const order = [
      ...new Set([
        ...first,
        ...Object.keys(archive).sort((a, b) => archive[b].w - archive[a].w),
      ]),
    ];
    function render(topic) {
      if (!topics.some((t) => t.dataset.topic === topic)) topic = "All";
      topics.forEach((b) =>
        b.setAttribute("aria-pressed", topic === b.dataset.topic),
      );
      list = order.filter(
        (k) => topic === "All" || archive[k].category === topic || (["Zijingang", "Xixi"].includes(topic) && archive[k].campus === topic),
      );
      $("#how-many").textContent = list.length + " images";
      $("#photo-note").textContent =
        topic === "Research" || topic === "Study"
          ? "Includes illustrative photography from Unsplash."
          : "Select a photograph for its full view and credit.";
      // Preserve reading and keyboard order across the responsive grid.
      grid.innerHTML = list.map((key, i) => printPhoto(key, i, true)).join("");
      all(".print")
        .slice(0, 9)
        .forEach((card, i) => {
          if (!motion.matches)
            card.animate(
              [
                { opacity: 0, transform: "translateY(18px)" },
                { opacity: 1, transform: "none" },
              ],
              {
                duration: 440,
                delay: i * 37,
                fill: "backwards",
                easing: "ease-out",
              },
            );
        });
    }
    topics.forEach(
      (b) =>
        (b.onclick = () => {
          const t = b.dataset.topic;
          render(t);
          history.replaceState(
            null,
            "",
            t === "All" ? "photos.html" : "photos.html?topic=" + t,
          );
        }),
    );
    render(params.get("topic"));
  }
  (reel || grid)?.addEventListener("click", (e) => {
    const target = e.target.closest("[data-print]");
    if (target) {
      if (reel) list = album[1];
      zoom(list.indexOf(target.dataset.print));
    }
  });
})();
