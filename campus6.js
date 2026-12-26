(() => {
  if (page !== "campuses") return;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  // Each pass visits every campus. The next pass shows other views of the same places.
  const collections = [
    [
      "commons-8",
      "commons-10",
      "campus-sunflowers",
      "ph5",
      "ph4",
      "ph2",
      "ph3",
      "lead7",
    ],
    ["ph10", "ph7", "ph8", "ph9"],
    ["commons-16", "commons-19", "commons-18", "commons-20", "commons-17"],
    ["ph17", "ph18", "ph16"],
    ["ph21", "ph19", "ph20", "ph22", "campus-zhijiang"],
    ["campus-zhoushan", "ph23", "ph24", "ph25", "ph26"],
    [
      "atlas-dusk",
      "lead9",
      "campus-arches",
      "campus-snow",
      "campus-reflection",
      "ph28",
      "ph29",
      "ph27",
      "ph30",
      "ph31",
      "ph33",
    ],
  ];
  const homes = [
    [
      "live8",
      "Residence halls",
      "Check which halls serve your campus and when room reservations open.",
    ],
    [
      "live9",
      "Your room",
      "Compare room types and rates. Check which furnishings are included before you pack.",
    ],
    [
      "live10",
      "Shared spaces",
      "Find out which kitchens, lounges and laundry facilities are available in your building.",
    ],
  ];
  const initial = Math.max(
    0,
    campuses.findIndex(([name]) => name === params.get("place")),
  );
  const hero = document.createElement("section");
  hero.className = "campus-tour";
  hero.id = "explore";
  hero.setAttribute("aria-label", "Seven campuses");
  hero.innerHTML = `<div class="tour-stage">
   <div class="tour-text"></div>
   <div class="tour-landscape"></div>
 </div>
 <div class="tour-controls">
 <div class="campus-list" role="group" aria-label="Choose a campus">${campuses.map(([name], i) => `<button type="button" data-campus="${i}">${name}</button>`).join("")}</div>
 <button class="tour-play" data-subject="campus tour" aria-label="Pause campus tour"></button>
 </div>`;
  const housing = document.createElement("section");
  housing.id = "housing";
  housing.innerHTML = `<div class="home-heading"><h2>Living on campus</h2>
 ${link("Housing guide", guide(95504))}</div>
 <p class="home-intro">A look inside the residences in Haining. Rooms and facilities vary by campus.</p>
 <div class="home-photos">${homes.map(([picture, label, text]) => `<figure><div>${frame(picture, "", "(max-width:740px) 90vw, 29vw")}</div><figcaption><h3>${label}</h3><p>${text}</p></figcaption></figure>`).join("")}</div>`;
  $("#campusMount").replaceWith(hero, housing);
  const stage = $(".tour-landscape"),
    bio = $(".tour-text"),
    strip = $(".campus-list"),
    links = all("[data-campus]");
  let index = initial,
    round = 0,
    revision = 0,
    cache = null;
  function candidate(i, pass) {
    const key = collections[i][pass % collections[i].length];
    if (cache?.key === key) return cache.img;
    const holder = document.createElement("div");
    holder.innerHTML = frame(
      key,
      "",
      "(max-width:760px) 90vw, min(53vw, 808px)",
      true,
    );
    const img = holder.firstElementChild;
    img.draggable = false;
    cache = { key, img };
    return img;
  }
  function info(i) {
    const [name, city, zh, , desc] = campuses[i];
    const words =
      i === 6
        ? "At ZJU’s International Business School, students study management in English."
        : desc;
    return `<h1>${name}</h1><div class="tour-city"><span lang="zh">${zh}</span> <span>${city}, China</span></div><p>${words}</p>${i === 6 ? link("Explore the business degree", "programs.html?id=0") : [0,2].includes(i) ? link("Photographs of " + name, "photos.html?topic=" + name) : link("Explore " + city, "places.html?city=" + city)}`;
  }
  function position(i, instant) {
    links.forEach((btn, j) => btn.setAttribute("aria-pressed", i === j));
    const item = links[i];
    strip.scrollTo({
      left: item.offsetLeft + (item.clientWidth - strip.clientWidth) / 2,
      behavior: instant || reduced.matches ? "instant" : "smooth",
    });
  }
  function paint(i, pass, img, first = false) {
    const old = stage.lastElementChild;
    index = i;
    round = pass;
    if (old) stage.replaceChildren(old);
    stage.append(img);
    bio.innerHTML = info(i);
    position(i, first);
    if (!first && !reduced.matches) {
      const a = img.animate(
        [
          { clipPath: "inset(0 0 0 100%)", scale: 1.045 },
          { clipPath: "inset(0)", scale: 1 },
        ],
        {
          duration: 890,
          easing: "cubic-bezier(.62,.05,.18,1)",
        },
      );
      a.onfinish = () => {
        if (old && old !== stage.lastElementChild) old.remove();
      };
      bio.animate(
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 490, easing: "cubic-bezier(.19,.72,.24,1)" },
      );
    } else if (old) old.remove();
  }
  const next = () => [
    (index + 1) % links.length,
    round + (index === links.length - 1 ? 1 : 0),
  ];
  async function present(i, pass, valid = () => true) {
    const id = ++revision,
      img = candidate(i, pass);
    try {
      await img.decode();
    } catch {
      if (!img.naturalWidth) return;
    }
    if (id === revision && valid()) paint(i, pass, img);
  }
  paint(initial, 0, candidate(initial, 0), true);
  const tour = sequence(
    hero,
    $(".tour-play"),
    5200,
    () => candidate(...next()),
    (valid) => present(...next(), valid),
  );
  function visit(i) {
    tour.sync();
    if (i !== index) present(i, round);
    else ++revision;
    const url = new URL(location.href);
    url.searchParams.set("place", campuses[i][0]);
    url.hash = "";
    history.replaceState(null, "", url);
  }
  bio.addEventListener("focusin", tour.pause);
  links.forEach((b, i) => {
    b.onclick = () => visit(i);
    b.onkeydown = (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const n =
        (i + (e.key === "ArrowLeft" ? -1 : 1) + links.length) % links.length;
      links[n].focus({ preventScroll: true });
      visit(n);
    };
  });
  let start;
  stage.addEventListener(
    "touchstart",
    (e) => (start = [e.touches[0].clientX, e.touches[0].clientY]),
    { passive: true },
  );
  stage.addEventListener(
    "touchend",
    (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start[0],
        dy = e.changedTouches[0].clientY - start[1];
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.7)
        visit((index + (dx > 0 ? -1 : 1) + links.length) % links.length);
      start = null;
    },
    { passive: true },
  );
  window.addEventListener("resize", () => position(index, true));
  document.fonts.ready.then(() => position(index, true));
  // The student-life filmstrip also advances while it's on screen.
  const reel = $(".reel"),
    group = $(".photos-nav");
  if (reel && group) {
    const pause = document.createElement("button");
    pause.className = "circle reel-play";
    pause.dataset.subject = "student photo gallery";
    group.prepend(pause);
    const photos = sequence(reel, pause, 4600, null, () => {
      if (!reel.classList.contains("dragging")) $(".nextPhoto").click();
    });
    for (const name of ["pointerdown", "focusin"])
      reel.addEventListener(name, photos.pause);
    group.addEventListener("click", (e) => {
      if (e.isTrusted && !pause.contains(e.target)) photos.pause();
    });
  }
  if (location.hash === "#housing")
    requestAnimationFrame(() =>
      housing.scrollIntoView({ behavior: "instant" }),
    );
})();
