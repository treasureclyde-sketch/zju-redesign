(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(.17,.77,.23,1)";
  function play(el, frames, duration = 500) {
    if (!el || reduced.matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(frames, { duration, easing: ease });
  }
  if (page === "about") {
    const room = $(".history-room"),
      sheet = $(".time-page"),
      photos = all(".time-frames figure"),
      story = $(".time-story");
    const last = photos.length - 1;
    let selected = -1,
      frameId;
    function show(i) {
      const [year, title, body] = historyEntries[i];
      const source =
        i < 6
          ? ["University milestones", official + "milestones/list.htm"]
          : i === 6
            ? ["Explore Haining", "campuses.html?place=Haining"]
            : ["Explore the degree", "programs.html?id=0"];
      const first = selected === -1;
      const sign = i > selected ? 1 : -1;
      selected = i;
      story.querySelector(".time-year").textContent = year;
      story.querySelector("h2").textContent = title;
      story.querySelector("p").textContent = body;
      story.querySelector(".time-more").innerHTML = link(...source);
      $(".time-note span").textContent =
        i === last ? "Continue to calligraphy" : "Scroll through the years";
      photos.forEach((photo, j) => photo.setAttribute("aria-hidden", j !== i));
      if (!first)
        play(
          story,
          [
            { opacity: 0.4, transform: "translateY(" + sign * 10 + "px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          290,
        );
    }
    const clamp = (x) => Math.max(0, Math.min(1, x));
    // The page owns the scroll. One sticky spread holds the archive until the final year.
    function draw() {
      frameId = 0;
      const distance = Math.max(1, room.offsetHeight - sheet.offsetHeight);
      const progress = clamp(-room.getBoundingClientRect().top / distance);
      // Keep the last print with its caption until the entire spread scrolls away.
      const place = Math.min(last, progress * (last + 0.85) - 0.12);
      const at = Math.min(last, Math.max(0, Math.floor(place + (reduced.matches ? 0.5 : 0.25))));
      if (at !== selected) show(at);
      photos.forEach((photo, i) => {
        const gap = i - (reduced.matches ? at : place);
        const outgoing = clamp((-gap - 0.19) / 0.62);
        const lift = outgoing * outgoing * (3 - 2 * outgoing);
        const depth = clamp(gap / 0.84);
        const rear = clamp(gap - 1);
        const rotation = -2.6 + depth * 7.1 - rear * 6.7;
        const scale = 1 - 0.05 * depth - 0.03 * rear;
        photo.style.transform =
          "translate3d(" +
          (-lift * 16 + depth * 3) +
          "%," +
          (-lift * 70 + depth * 1.5 - rear * 3) +
          "%,0) rotate(" +
          (rotation - lift * 12) +
          "deg) scale(" +
          scale +
          ")";
        photo.style.opacity = String(
          (1 - clamp((outgoing - 0.24) / 0.68)) * (1 - clamp(gap - 2)),
        );
        photo.style.visibility =
          i < at || outgoing >= 1 || gap >= 3 ? "hidden" : "visible";
      });
    }
    function queue() {
      if (!frameId) frameId = requestAnimationFrame(draw);
    }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("pageshow", queue);
    reduced.addEventListener("change", queue);
    document.fonts.ready.then(queue);
    draw();
  }
  if (page === "photos") {
    const grid = $("#prints"),
      toggle = $("#change-layout"),
      contact = $(".contact");
    function spotlight() {
      const cards = all("#prints .print");
      const focus = cards.length > 12 ? [4, 7, 11] : cards.length >= 5 ? [3, 4, 2] : [0, 1, 2];
      contact.innerHTML = focus
        .map((k, i) => {
          const key = cards[k].dataset.print;
          return (
            '<button class="sample" aria-label="View ' +
            escapeText(archive[key].title) +
            '" style="--i:' +
            i +
            '">' +
            frame(key, "", "(max-width:740px) 30vw, 18vw", true) +
            "</button>"
          );
        })
        .join("");
      all(".sample").forEach((btn, i) => {
        btn.onclick = () => cards[focus[i]].click();
      });
    }
    spotlight();
    new MutationObserver(spotlight).observe(grid, { childList: true });
    toggle.onclick = () => {
      const compact = grid.classList.toggle("contact-grid");
      toggle.setAttribute("aria-pressed", compact);
      toggle.setAttribute(
        "aria-label",
        compact ? "Use editorial layout" : "Use compact grid",
      );
      toggle.querySelector("span").textContent = compact
        ? "Editorial view"
        : "Compact grid";
      play(
        grid,
        [
          { opacity: 0.28, transform: "translateY(18px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        550,
      );
    };
  }
  if (page === "index") {
    const prompts = [
      [
        "Degrees",
        "Find a <em>program</em>",
        "Where would you like to study? Compare degrees by subject, teaching language and campus.",
        "Browse programs",
        "programs.html",
        "zibs9",
        "campus-tree",
      ],
      [
        "Costs",
        "Plan your <em>budget</em>",
        "Tuition is only part of the cost. Compare two degrees in yuan and add your own estimate for housing, meals and transport.",
        "Compare costs",
        "programs.html#compare",
        "live9",
        "study-notes",
      ],
      [
        "Student life",
        "Picture your <em>day</em>",
        "See where students spend time between classes, from a quiet corner in the library to the athletics track.",
        "Follow a day at ZJU",
        "#day",
        "campus-cycling",
        "campus-calligraphy",
      ],
    ];
    const text = $(".welcome-text");
    text.innerHTML =
      '<h2>Study at ZJU</h2><div class="preferences" role="group" aria-label="Choose what matters to you">' +
      prompts
        .map(([n], i) => '<button data-interest="' + i + '">' + n + "</button>")
        .join("") +
      '</div><div id="priority" aria-live="polite"></div>';
    const buttons = all("[data-interest]");
    function choose(i) {
      const [n, t, copy, action, url, big, small] = prompts[i];
      buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
      $("#priority").innerHTML = "<p>" + copy + "</p>" + link(action, url);
      [
        [".pair-main", big, "(max-width:720px) 105vw, 65vw"],
        [".pair-inset", small, "(max-width:720px) 49vw, 28vw"],
      ].forEach(([s, k, w]) => {
        if ($(s + " img").getAttribute("src") === "assets/" + k + ".webp")
          return;
        const temp = document.createElement("div");
        temp.innerHTML = frame(k, "", w, true);
        const next = temp.firstChild;
        next
          .decode()
          .then(() => {
            if (buttons[i].getAttribute("aria-pressed") !== "true") return;
            $(s).replaceChildren(next);
            play(
              next,
              [
                { opacity: 0.1, clipPath: "inset(0 0 35% 0)" },
                { opacity: 1, clipPath: "inset(0)" },
              ],
              500,
            );
          })
          .catch(() => {});
      });
      play($("#priority"), [
        { opacity: 0.2, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ]);
    }
    choose(0);
    buttons.forEach((b, i) => (b.onclick = () => choose(i)));
  }
  const footer = document.querySelector("footer"),
    top = document.createElement("button");
  top.className = "return-top";
  top.innerHTML = "Back to top " + icon("down");
  top.onclick = () => {
    window.scrollTo({
      top: 0,
      behavior: reduced.matches ? "instant" : "smooth",
    });
    document.querySelector("header .brand").focus({ preventScroll: true });
  };
  footer.querySelector("nav").append(top);
})();
