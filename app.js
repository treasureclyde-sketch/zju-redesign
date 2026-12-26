const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const page = document.body.dataset.page;
if (page === "index" && !location.hash) {
  history.scrollRestoration = "manual";
  window.scrollTo({ top: 0, behavior: "instant" });
}
const marks = {
  next: '<path d="M3 12h18m-8-8 8 8-8 8"/>',
  down: '<path d="M12 2v20m-7-7 7 7 7-7"/>',
  search: '<circle cx="10" cy="10" r="7.7"/><path d="m16 16 6 6"/>',
  menu: '<path d="M1 8h22M1 16h22"/>',
  close: '<path d="m4 4 16 16M4 20 20 4"/>',
  ext: '<path d="M5 19 19 5M6 5h13v13"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true">' + marks[k] + "</svg>";
const brand =
  '<a class="brand" href="index.html" aria-label="Zhejiang University home"><img src="assets/seal.png" alt=""><span><img src="assets/script.png" lang="zh" alt="浙江大学">ZHEJIANG UNIVERSITY</span></a>';
const links = Object.entries(nav)
  .map(
    ([k, v]) =>
      "<a " +
      (page == k ? 'aria-current="page" ' : "") +
      'href="' +
      k +
      '.html">' +
      v +
      "</a>",
  )
  .join("");
const header =
  "<header>" +
  brand +
  "<nav>" +
  links +
  '</nav><div class="tools"><button aria-label="Search" id="search">' +
  icon("search") +
  '</button><i></i><button aria-label="Menu" id="menu">' +
  icon("menu") +
  "</button></div></header>";
const escapeText = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const series = [
  ["campus-reflection", "International Campus", "Haining"],
  ["campus-picnic", "By the lake", "Haining"],
  ["commons-9", "Yuhangtang Canal", "Hangzhou"],
  ["commons-8", "Zijingang South Gate", "Hangzhou"],
  ["city-skyline", "Qiantang River", "Hangzhou"],
  ["atlas-orchard", "Lakeside at dusk", "Haining"],
];
const frame = (
  k,
  desc = "",
  size = "(max-width: 760px) 94vw, 46vw",
  eager = false,
) => {
  const m = archive[k];
  if (!m) throw Error("Missing photo " + k);
  const src = "assets/" + k + ".webp";
  const candidates =
    m.w > 1120
      ? "assets/thumb/" +
        k +
        ".webp 520w, assets/medium/" +
        k +
        ".webp 1120w, " +
        src +
        " " +
        m.w +
        "w"
      : "assets/thumb/" + k + ".webp 520w, " + src + " " + m.w + "w";
  return `<img loading="${eager ? "eager" : "lazy"}" decoding="async" alt="${escapeText(desc || m.alt)}" src="${src}" srcset="${candidates}" sizes="${size}" width="${m.w}" height="${m.h}">`;
};
const photo = (key, alt = "") => frame(key, alt);
const link = (txt, url) =>
  '<a class="action" href="' +
  url +
  '">' +
  txt +
  icon(url.startsWith("https") ? "ext" : "next") +
  "</a>";
const tag = (t) => '<div class="tag">' + t + "</div>";
const front = (t, desc, pic) =>
  '<section class="front">' +
  frame(
    pic,
    "",
    "max(100vw, " + Math.round((66 * archive[pic].w) / archive[pic].h) + "vh)",
    true,
  ) +
  tag("Zhejiang University &nbsp; / &nbsp; " + nav[page]) +
  "<h1>" +
  t +
  "</h1><p>" +
  desc +
  "</p></section>";
const duo = (pic, title, body, cta = "", href = "", pre = "") =>
  '<section class="duo wrap"><div>' +
  (pre ? tag(pre) : "") +
  "<h2>" +
  title +
  "</h2><p>" +
  body +
  "</p>" +
  (cta ? link(cta, href) : "") +
  "</div>" +
  photo(pic) +
  "</section>";
const hero = `<section id="hero" aria-roledescription="carousel" aria-label="Zhejiang University in pictures">
<div class="scenery" aria-hidden="true">${series.map(([key], j) => `<div class="landscape${j === 0 ? " current" : ""}">${j === 0 ? '<img fetchpriority="high" src="assets/campus-reflection.webp" alt="" width="2800" height="2100">' : ""}</div>`).join("")}</div>
<div class="shade"></div>
<div id="intro">
 <div id="title"><h1><span>Zhejiang</span> <span><em>University</em></span></h1></div>
 <div class="hero-links"><a id="discover-link" href="programs.html">Find a program ${icon("next")}</a><a href="admissions.html">Admissions ${icon("next")}</a></div>
</div>
<div class="rail">
 <div class="rail-left"><a href="#discover" class="scroll" aria-label="Scroll to explore">${icon("down")}<span>Scroll to explore</span></a>
 <button id="replay" aria-label="Replay intro"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5v6h6M4.5 10a8 8 0 1 1 .8 7"/></svg><span>Replay intro</span></button></div>
 <div class="pick-view" role="group" aria-label="Campus slideshow">
 <div class="view-name"><button type="button" id="gallery-control" data-subject="slideshow" aria-label="Pause slideshow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16M16 4v16" stroke-width="3"/></svg></button>${icon("pin")}<span>${series[0][1]} · ${series[0][2]}</span></div>
</div></div>
</section>
`;
const hours = [
  [
    "09:00",
    "z36",
    "A question in class",
    "How does a message change as it crosses cultures? At the International Business School in Haining, students study communication alongside management.",
    "Explore the degree",
    "programs.html?id=0",
  ],
  [
    "12:30",
    "campus-library",
    "Between lectures",
    "Find a quiet place to read in the International Campus library, then meet your project group for the afternoon.",
    "Visit the campus",
    "campuses.html?place=Haining",
  ],
  [
    "16:00",
    "atlas-mic",
    "Behind the microphone",
    "How would you introduce your hometown to a listener halfway around the world? In the recording booth, every word has to earn its place.",
    "After class",
    "campuses.html#clubs",
  ],
  [
    "18:40",
    "campus-twilight",
    "The last light",
    "As the light fades in Haining, the sky turns pink over the water. A lakeside path leads back to the heart of the International Campus.",
    "Explore Haining",
    "places.html?city=Haining",
  ],
];
const chapterClock = `<svg viewBox="0 0 100 100" aria-hidden="true" class="dial"><circle cx="50" cy="50" r="48"/>${Array.from({ length: 60 }, (_, i) => `<path d="M50 5V${i % 5 ? 7 : 12}" transform="rotate(${i * 6} 50 50)"/>`).join("")}<g id="hh"><path d="M50 50V27"/></g><g id="mm"><path d="M50 50V16"/></g><circle cx="50" cy="50" r="2"/></svg>`;
const day = `<section class="day" id="day" aria-label="An illustrated day at Zhejiang University">
 <div class="day-stage">
  <div class="day-frames">${hours.map(([time, key], i) => `<div class="day-shot${i ? "" : " selected"}" aria-hidden="${!!i}">${frame(key, "", "(max-width: 820px) max(100vw, 88vh), max(55vw, 175vh)")}</div>`).join("")}</div>
  <div class="day-stamp">${chapterClock}<div><h2>A day at <em>ZJU</em></h2></div></div>
  <nav class="hours" aria-label="Time of day">${hours.map(([time], i) => `<a href="#moment-${i}" aria-current="${i === 0}">${time}</a>`).join("")}</nav>
 </div>
 <div class="moments">${hours.map(([time, key, title, copy, cta, url], i) => `<article class="moment" id="moment-${i}"><div>${tag(time + " &nbsp; / &nbsp; " + "Haining")}<h3>${title}</h3><p>${copy}</p>${link(cta, url)}</div></article>`).join("")}</div>
</section>`;
const home =
  hero +
  `<section id="discover" class="welcome wrap">
<div class="welcome-text"><h2>Study at<br><em>Zhejiang</em></h2>
<p>Choose a degree taught in English or Chinese. Compare the time, tuition and location for each program, then build your application plan.</p>
${link("Find a program", "programs.html")}${link("Plan your application", "admissions.html#plan")}</div>
<div class="pair"><div class="pair-main">${frame("zibs9", "", "(max-width:720px) 106vw, 65vw")}</div><div class="pair-inset">${frame("campus-tree", "", "(max-width: 720px) 38vw, 18vw")}</div></div></section>` +
  day +
  `<section class="research-window"><div class="field"><img loading="lazy" decoding="async" src="assets/cell-detail.webp" srcset="assets/cell-detail-sm.webp 1220w, assets/cell-detail.webp 2600w" sizes="(max-width:760px) 100vw, 70vw" width="2600" height="2600" alt="Fluorescence micrograph of cell nuclei in blue and violet"></div><div><h2>Inside a <em>cell</em></h2><p>For more than 30 years, scientists knew calcium could enter a cell’s recycling compartments. How did it get in?</p>${link("Explore the research", "research.html")}</div><span class="photo-credit">Illustration · National Cancer Institute / Unsplash</span></section>`;
const cityViews = [
  [
    "West Lake",
    "西湖",
    "A city by the lake",
    "West Lake sits between wooded hills and the streets of Hangzhou. From Yuquan Campus, a walk through the botanical garden takes you toward its western shore.",
    "city-teahouse",
  ],
  [
    "Longjing",
    "龙井",
    "Into the tea hills",
    "Beyond the lake, narrow paths wind between rows of tea bushes. In spring, growers pick the tender leaves used to make Longjing, Hangzhou’s signature green tea.",
    "city-terraces",
  ],
  [
    "Qiantang",
    "钱塘江",
    "Along the river",
    "On the east side of the city, the towers of Qianjiang New City look across the Qiantang River. Follow the waterfront to find the gold sphere of the Hangzhou International Conference Center.",
    "city-river",
  ],
];
const postcards = `<section class="city-views" id="hangzhou" aria-label="Around Hangzhou">
 <div class="city-tabbar" role="group" aria-label="Choose a place">${cityViews.map(([name], i) => `<button data-city="${i}" aria-pressed="${i === 0}">${name}</button>`).join("")}</div>
 <div class="city-panorama">${frame("city-teahouse", "", "max(100vw, 111vh)")}</div>
 <div class="city-text" aria-live="polite"><div>${tag("Hangzhou · 杭州")}<h2></h2><p></p>${link("Explore the city guide", "places.html")}</div></div>
 <div class="city-name" lang="zh" aria-hidden="true"></div>
</section>`;
const historyEntries = [
  [
    "1897",
    "Qiushi Academy",
    "Zhejiang University traces its roots to a new school in Hangzhou. Qiushi Academy opened its doors in 1897, bringing a modern approach to higher education to the city.",
    "The entrance to Qiushi Academy.",
  ],
  [
    "1928",
    "A new name",
    "As the school grew, it took the name National Chekiang University. Chekiang was an earlier English spelling of Zhejiang.",
    "National Chekiang University beside the water.",
  ],
  [
    "1938",
    "Seeking truth",
    "The university adopted “Seeking Truth” (求是) as its motto. Those two characters live on in the first half of today’s motto, “Seeking Truth and Pursuing Innovation.”",
    "Handwritten calligraphy on the spirit of Qiushi.",
  ],
  [
    "1998",
    "Four universities reunite",
    "Zhejiang University joined with Hangzhou University, Zhejiang Agricultural University and Zhejiang Medical University to form the university known today as ZJU.",
    "The 1998 ceremony marking the merger of four universities.",
  ],
  [
    "2001",
    "A home for new ventures",
    "Zhejiang University Science Park opened to help researchers bring technology out of the lab and support young companies as they grew.",
    "The Zhejiang University Science Park buildings.",
  ],
  [
    "2013",
    "Light as air",
    "ZJU researchers created an exceptionally light carbon aerogel. In this photograph, a small piece of the material rests on a single head of grass.",
    "A piece of carbon aerogel resting on a head of grass.",
  ],
  [
    "2016",
    "The first class in Haining",
    "In September, the International Campus welcomed its first students. Today the campus connects ZJU with the University of Edinburgh and the University of Illinois Urbana-Champaign.",
    "The International Campus in Haining today.",
    "atlas-dusk",
  ],
  [
    "2020",
    "A business school in Haining",
    "Zhejiang University established its International Business School. Students at the school can now study Global Communication and Management in English.",
    "Students on the International Campus today.",
    "zibs6",
  ],
];
const about =
  `<section class="history-room" aria-labelledby="archive-title">
    <div class="time-page">
     <h1 id="archive-title">Zhejiang through time</h1>
     <div class="time-spread">
      <div class="time-frames">${historyEntries.map(([year, title, body, alt, key], i) => `<figure aria-hidden="${!!i}" style="z-index:${historyEntries.length - i}"><img src="assets/${key ? "medium/" + key + ".webp" : "archive/" + year + ".webp"}" alt="${alt}" decoding="async" fetchpriority="${i ? "low" : "high"}"><figcaption>${alt}</figcaption></figure>`).join("")}</div>
      <div class="time-story" aria-live="polite" aria-atomic="true">
        <div class="time-year">1897</div><h2></h2><p></p><div class="time-more"></div>
      </div>
     </div>
     <div class="time-note" aria-hidden="true">${icon("down")}<span>Scroll through the years</span></div>
    </div>
   </section>` + postcards;
const filter = (id, label, options) =>
  "<label>" +
  label +
  '<select id="' +
  id +
  '"><option value="">All ' +
  label.toLowerCase() +
  "</option>" +
  options.map((a) => "<option>" + a + "</option>").join("") +
  "</select></label>";
const finder =
  front(
    "Find a program",
    "Selected degrees for international applicants · 2027 entry",
    "campus-mentor",
  ) +
  `<section id="finder" class="wrap"><div class="filters"><label>Program search<input id="query" type="search" placeholder="Name or campus"></label>${filter("level", "Degrees", levels)}${filter("lang", "Languages", ["English", "Chinese"])}${filter("field", "Fields", [...new Set(programs.map((p) => p[3]))])}</div><div class="count"><span aria-live="polite" id="count"></span><button id="reset">Clear filters</button></div><div id="results"></div><p>Tuition is shown in Chinese yuan. Check the full catalog for additional fees, eligibility and dates.</p>${link("Full official catalog", intake)}</section>`;
const life = '<div id="campusMount"></div>';
// Dedicated page scripts render the covers. Avoid downloading placeholder photography.
const research = '<section class="front"><h1>Research</h1></section>';
const admissions =
  '<section class="front"><h1>International admissions</h1></section>' +
  `<section class="wrap route" id="plan">
<div class="planner-heading"><div>${tag("Application guide")}<h2>Your path to ZJU</h2></div>
<div class="degrees" role="group" aria-label="Degree level">${levels.map((level, i) => `<button aria-pressed="${i === 0}">${level}</button>`).join("")}</div></div>
<div id="process">
<aside id="route-picture" aria-label="Application planner"></aside>
<div class="chapters"></div></div></section>
<div class="apply">${frame("live8", "", "max(100vw, 90vh)")}<div>${tag("International College")}<h2>Ready to apply?</h2>${link("Official application portal", "https://intlstudent.zju.edu.cn/#/login")}${link("Admissions office", guide(95507))}</div></div>`;
const albums = {
  index: [
    "Life at Zhejiang",
    [
      "atlas-chess",
      "atlas-jump",
      "atlas-gallery",
      "atlas-arches",
      "atlas-dinner",
      "atlas-court",
      "atlas-forum",
      "commons-18",
      "campus-painting",
      "zibs7",
      "campus-flowers",
      "atlas-garden",
      "campus-paper",
      "commons-15",
      "campus-lanterns",
    ],
  ],
  programs: [
    "Learning together",
    [
      "atlas-lesson",
      "atlas-tour",
      "atlas-read",
      "atlas-fair",
      "atlas-museum",
      "z49",
      "hadm20",
      "z1",
      "z25",
      "z10",
      "z37",
    ],
  ],
  about: [
    "Around Hangzhou",
    [
      "city-jixian",
      "city-lotus",
      "city-bridge",
      "city-harvest",
      "city-road",
      "city-boat",
      "city-temple",
      "city-garden",
      "city-hills",
      "city-lanterns",
    ],
  ],
  campuses: [
    "Beyond the classroom",
    [
      "atlas-runners",
      "atlas-drum",
      "atlas-square",
      "atlas-piano",
      "atlas-trees",
      "atlas-clock",
      "atlas-lecture",
      "campus-highjump",
      "lead8",
      "hadm21",
      "campus-stadium",
      "campus-calligraphy",
      "zibs5",
      "campus-badminton",
      "campus-cycling",
      "campus-nightfall",
    ],
  ],
  research: [
    "Science in pictures",
    [
      "atlas-mentor",
      "atlas-lab",
      "study-energy-lab",
      "campus-pipette",
      "study-objective",
      "study-microscope",
      "study-pipette",
      "study-solar-installation",
      "study-solar-sky",
    ],
  ],
};
const album = albums[page];
const number5 = (n) => String(n).padStart(2, "0");
const printPhoto = (key, i, grid = false) => {
  const m = archive[key];
  return `<button class="${grid ? "print" : "still"}${m.w <= 800 ? " compact-photo" : ""}" aria-label="Enlarge photo — ${escapeText(m.title)}" data-print="${key}"><span class="print-img" style="--ratio:${m.w}/${m.h}">${frame(key, "", grid ? `(max-width:720px) ${i % 5 === 0 ? 89 : 50}vw, ${[0, 7].includes(i % 10) ? 62 : 40}vw` : "(max-width:720px) 95vw, 47vw")}<b aria-hidden="true">+</b></span><span class="print-title"><small>${number5(i + 1)}</small>${escapeText(m.title)}</span></button>`;
};
const gallery =
  album && page !== "index"
    ? `<section class="album" aria-label="Photo journal"><div class="album-head"><h2>${album[0]}</h2><div class="photos-nav"><button class="circle prevPhoto" aria-label="Previous photo">${icon("next")}</button><button class="circle nextPhoto" aria-label="Next photo">${icon("next")}</button></div></div>
<div class="reel">${album[1].map((key, i) => printPhoto(key, i)).join("")}</div><div class="reel-end"><div class="position"><span></span></div>${link("All photography", "photos.html")}</div>
${page === "research" ? '<p class="references">ZJU campus photography and illustrative images from Unsplash. <a href="credits.html">Photographer credits ↗</a></p>' : ""}</section>`
    : "";
const library = `<section class="archive-head"><div class="archive-lead"><h1>Photo <em>journal</em></h1><div class="contact" aria-label="Featured photographs"></div></div><div class="topics" role="group" aria-label="Photo categories">${["All", "Campus", "Students", "Hangzhou", "Zijingang", "Xixi", "Haining", "Zhoushan", "Research", "Study"].map((t) => `<button data-topic="${t}">${t}</button>`).join("")}</div><div class="archive-sub"><span id="how-many" role="status"></span><span id="photo-note"></span><button id="change-layout" aria-label="Use compact grid" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM3 14h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7z"/></svg><span>Compact grid</span></button></div></section><div id="prints"></div>`;
const footer =
  "<footer>" +
  brand +
  "<nav>" +
  links +
  '<a href="places.html">City guide</a><a href="photos.html">Photography</a></nav><div>Independent redesign concept · Unofficial <a href="' +
  official +
  '">Official ZJU site ↗</a><button id="credits">Sources & credits</button></div></footer>';
const pages = {
  places: '<div id="cities"></div>',
  index: home,
  photos: library,
  about,
  programs: finder,
  campuses: life,
  research,
  admissions,
};
document.body.insertAdjacentHTML(
  "afterbegin",
  '<a href="#main" class="access">Skip to content</a>' +
    header +
    '<main id="main">' +
    pages[page] +
    gallery +
    "</main>" +
    footer +
    '<dialog aria-label="Details"><form method="dialog"><button aria-label="Close">' +
    icon("close") +
    '</button></form><div id="panel"></div></dialog>',
);

const dialog = $("dialog");
function show(html) {
  $("#panel").innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclick = (e) => {
  const b = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom)
  )
    dialog.close();
};
const sectionPhotos = {
  places: "city-hills",
  index: "campus-bridge",
  about: "campus-clock",
  programs: "z49",
  research: "campus-pipette",
  campuses: "campus-snow",
  admissions: "campus-arches",
  photos: "city-jixian",
};
$("#menu").onclick = () => {
  const labels = {
    index: "Home",
    ...nav,
    places: "City guide",
    photos: "Photography",
  };
  const entries = Object.entries(labels);
  dialog.classList.add("contents-menu");
  dialog.setAttribute("aria-label", "Site menu");
  const list = entries
    .map(
      ([file, title], i) =>
        `<a href="${file}.html" data-for="${file}" ${page === file ? 'aria-current="page"' : ""}><small>${number5(i + 1)}</small><span>${title}</span>${icon("next")}</a>`,
    )
    .join("");
  show(
    `<div class="contents-view" aria-hidden="true">${brand}<div class="contents-photo"></div><span class="contents-label"></span></div><div class="contents-links">${tag("Explore Zhejiang")}<nav aria-label="Sections">${list}</nav>${link("Official ZJU site", official)}</div>`,
  );
  $(".contents-view a").removeAttribute("href");
  const cover = $(".contents-photo"),
    caption = $(".contents-label");
  let shown,
    rev = 0;
  async function picture(section) {
    if (shown === section) return;
    shown = section;
    const version = ++rev,
      key = sectionPhotos[section];
    const frameBox = document.createElement("div");
    frameBox.innerHTML = frame(
      key,
      "",
      "(max-width:740px) 100vw, max(50vw, 140vh)",
      true,
    );
    const pic = frameBox.firstElementChild;
    try {
      await pic.decode();
    } catch {
      return;
    }
    if (version !== rev || !cover.isConnected) return;
    cover.replaceChildren(pic);
    caption.textContent = archive[key].title;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pic.animate(
        [
          { opacity: 0.25, transform: "scale(1.062)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 640, easing: "cubic-bezier(.18,.74,.16,1)" },
      );
    }
  }
  all(".contents-links nav a").forEach((a) => {
    a.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") picture(a.dataset.for);
    });
    a.addEventListener("focus", () => picture(a.dataset.for));
  });
  picture(page);
};
$("#credits").onclick = () =>
  show(
    tag("Project notes") +
      "<h2>Sources & credits</h2><p>This is an independent concept for an international admissions portfolio. Zhejiang University has not endorsed this site.</p><p>Find image and film credits in the source index. Campus and research photography and university marks belong to their respective owners. Used for private design review.</p>" +
      link("Image sources and licenses", "credits.html") +
      link("ZJU admissions", intake),
  );
const route = (file, key, value) =>
  file + ".html?" + key + "=" + encodeURIComponent(value);
$("#search").onclick = () => {
  show(
    tag("Search ZJU") +
      '<input id="term" type="text" aria-label="Search the site" placeholder="Search programs, campuses or pages"><div id="matches"></div>',
  );
  const arr = [
    ["A day at ZJU", "index.html#day"],
    ["Hangzhou · West Lake", "about.html#hangzhou"],
    ["Photography", "photos.html"],
    ["A day at Zijingang · Metro, classes and museum", "campuses.html#zijingang"],
    ["Xixi · Photography", "photos.html?topic=Xixi"],
    ["Hangzhou · City guide", "places.html"],
    ["Haining · City guide", "places.html?city=Haining"],
    ["Zhoushan · City guide", "places.html?city=Zhoushan"],
    ["Entrepreneurship · ZIBS", "programs.html#business"],
    ["Business research · Hidden champions", "research.html#business"],
    ...Object.entries(nav).map(([k, v]) => [v, k + ".html"]),
    ...campuses.map(([c]) => [c + " Campus", route("campuses", "place", c)]),
    ...programs.map(([t, l], i) => [
      t + (i === 0 ? " (GCM)" : "") + " · " + levels[l],
      route("programs", "id", i),
    ]),
  ];
  const term = $("#term");
  term.focus();
  term.oninput = () => {
    $("#matches").innerHTML =
      arr
        .filter(([t]) =>
          t.toLowerCase().includes(term.value.trim().toLowerCase()),
        )
        .map((a) => link(...a))
        .join("") || "<p>No results. Try “Finance” or “Haining”.</p>";
  };
  term.oninput();
};
// The program guide and school notices describe different parts of the 2027 intake.
const entryGuide = "https://iczu.zju.edu.cn/admissionsen/2026/1110/c95498a3225495/page.psp", businessNotice = "https://zibs.zju.edu.cn/enzibs/Admissions/list.htm";
const programCatalog = (lang, cycle) => cycle ? guide(catalogs[cycle]) :
  lang === "Chinese" ? "https://iczu.zju.edu.cn/_upload/article/files/c9/7e/7814085c40f2a430addf18fd4553/efde9e8e-391f-4dff-a11c-5a9e0a2661c6.pdf" : "https://iczu.zju.edu.cn/_upload/article/files/c9/7e/7814085c40f2a430addf18fd4553/291c6d13-dfab-41be-9d98-116e62a17387.pdf";
function entryFor(id) {
  const [name,level,lang,field] = programs[id];
  if (level !== 0) return null;
  const management = name === "Business Administration" || name === "Accounting";
  const engineering = field === "Engineering";
  const dual = name.includes("Dual Degree");
  if (lang === "Chinese") return {
    exam: "CSCA in Chinese · Humanities Chinese and Mathematics",
    proof: management ? "HSK 6 · at least 220" : "HSK 5 · at least 210",
    note: "ZJU’s general guide lists 28 February 2027. The Chinese-taught catalog prints 2026 in its deadline note. Confirm your date with International College.",
    deadline: "Verify the deadline with International College",
  };
  if (id === 0) return {
    exam: "CSCA Mathematics in English",
    proof: "IELTS Academic 6.5 or TOEFL 80",
    note: "ZIBS lists 28 February for Early Action and 31 May for the final round in 2027, Beijing time. The university catalog also lists Duolingo 120. Confirm acceptance with ZIBS before relying on it.",
    deadline: "28 Feb early or 31 May final · 2027, Beijing time",
  };
  return {
    exam: engineering ? "CSCA Mathematics and Physics in English" : "CSCA Mathematics and Chemistry in English",
    proof: dual ? "Check the ZJU–Edinburgh English requirements" : "Check language scores and test exemptions",
    note: engineering ? "The two application rounds close on 28 February and 31 May 2027. Check the high school mathematics and physics requirements."
      : dual ? "Apply by 31 May 2027. Biology and chemistry must have been compulsory high school subjects."
      : "Apply by 31 May 2027. The catalog specifies at least 70% in high school mathematics, physics, chemistry and biology.",
    deadline: engineering ? "28 Feb or 31 May 2027 · confirm round" : "31 May 2027 · confirm closing time",
  };
}
function profileFor(id) {
  const req = entryFor(id);
  if (!req) return "";
  const chinese = programs[id][2] === "Chinese";
  const lead = id === 0 ? "<p>At ZIBS in Haining, students combine management and communication courses. No HSK score is required for entry.</p>" : "";
  const source = id === 0 ? link("ZIBS admissions", businessNotice) :
    chinese ? link("General guide", entryGuide) : programs[id][0].includes("Dual Degree") ? link("Institute requirements", "https://zje.zju.edu.cn/zje/EntryRequirements/list.htm") : "";
  const test = !chinese && id!==0 && !programs[id][0].includes("Dual Degree") ?
    "IELTS 6.0 (each section 5.0+), TOEFL 75 (each section 15+), CAE 170 or Duolingo 100" : req.proof;
  return lead + `<p><strong>${req.exam}</strong> · ${test}</p><p>${req.note}</p>` + source;
}
const params = new URLSearchParams(location.search);
if (page === "programs") {
  const fields = all(".filters input,.filters select");
  function update() {
    const [q, l, lang, f] = fields.map((v) => v.value.trim());
    let found = 0;
    $("#results").innerHTML =
      programs
        .map(
          ([name, cycle, language, field, years, fee, campus, total], id) => {
            if (
              (l && levels[cycle] !== l) ||
              (lang && language !== lang) ||
              (f && field !== f) ||
              ![name, campus, field, id === 0 ? "GCM ZIBS" : ""]
                .join(" ")
                .toLowerCase()
                .includes(q.toLowerCase())
            )
              return "";
            found++;
            const details = profileFor(id);
            const place = campuses.some((c) => c[0] === campus)
              ? link(campus + " Campus", route("campuses", "place", campus))
              : campus
                ? "Yiwu · International School of Medicine"
                : "Confirm the study location with the department.";
            return (
              '<details id="degree' +
              id +
              '"><summary><span>' +
              name +
              "</span><small>" +
              levels[cycle] +
              "</small><small>" +
              language +
              '</small><b></b></summary><div class="info">' +
              tag(field) +
              "<h3>" +
              years +
              " years &nbsp; · &nbsp; RMB " +
              fee.toLocaleString("en-US") +
              (total ? " total" : " / year") +
              "</h3>" +
              details +
              place +
              link(
                "Plan your application",
                "admissions.html?id=" + id + "#plan",
              ) +
              link(
                "Official 2027 catalog",
                programCatalog(language, cycle),
              ) +
              "</div></details>"
            );
          },
        )
        .join("") ||
      "<p>No matching programs in this selection. Clear a filter or open the full catalog below.</p>";
    $("#count").textContent = found + " program" + (found === 1 ? "" : "s");
  }
  fields.forEach((v) => (v.oninput = update));
  $("#reset").onclick = () => {
    fields.forEach((v) => (v.value = ""));
    update();
  };
  const cycle = params.get("level");
  if (levels.includes(cycle)) $("#level").value = cycle;
  update();
  const id = Number(params.get("id"));
  if (params.has("id") && Number.isInteger(id) && programs[id]) {
    let el = $("#degree" + id);
    el.open = true;
    el.scrollIntoView();
  }
}
if (page === "admissions") {
  const tabs = all(".degrees button"),
    tool = $("#route-picture"),
    compact = matchMedia("(max-width: 900px)");
  let cycle = 0,
    step = 0,
    monthly = "";
  const choices = levels.map((_, i) => programs.findIndex((p) => p[1] === i)),
    checked = new Set();
  const money = (n) =>
    "¥" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const panels = [
    [
      "Choose a program",
      "Compare subjects, languages and locations. Select a program in the planner to carry it through all four steps.",
    ],
    [
      "Check requirements",
      [
        "Confirm the CSCA subjects and exam language for your program. Review the accepted language tests and school qualifications.",
        "Check the academic background and language requirements. Ask your department whether you need a supervisor’s provisional acceptance.",
        "Check the research proposal and language requirements. Review your department’s instructions for contacting a supervisor.",
      ],
    ],
    [
      "Plan your budget",
      "Add your monthly costs for housing, meals and transport. Check insurance and scholarship deadlines separately.",
    ],
    [
      "Submit your application",
      "Use the official ZJU portal to upload documents, submit your application and check its status. Your checklist stays on this page.",
    ],
  ];
  const livingByProgram = new Map();
  function safeMonthly(s) {
    if (!s) return "";
    const n = Number(s);
    return Number.isFinite(n) &&
      n >= 0 &&
      n <= 1e7 &&
      Math.abs(n - Math.round(n * 100) / 100) < 0.00001
      ? String(n)
      : "";
  }
  if (
    params.get("from") === "compare" &&
    /^\d+$/.test(params.get("id") || "")
  ) {
    const id = Number(params.get("id"));
    try {
      livingByProgram.set(
        id,
        safeMonthly(sessionStorage.getItem("zju-cost-" + id)),
      );
    } catch {}
  }
  function checklist(id, step, cycle, language) {
    const req = entryFor(id);
    if (step === 3)
      return [
        req?.deadline || "Check the deadline and time zone",
        "Match your name to your passport",
        "Review all uploads in the portal",
        id === 0 ? "Pay the non-refundable RMB 800 application fee" : "Check any application fee",
      ];
    return [
      [
        "Check secondary school qualifications",
        req?.exam,
        req?.proof,
        "Check translations and any guardian documents",
      ],
      [
        "Confirm prior degree eligibility",
        "Review language test requirements",
        "Check reference letter requirements",
        "Confirm supervisor arrangements",
      ],
      [
        "Confirm prior degree eligibility",
        "Review language test requirements",
        "Check the research proposal format",
        "Confirm supervisor arrangements",
      ],
    ][cycle];
  }
  function printPlan() {
    const id = choices[cycle];
    const [name, level, language, field, years, fee, place, full] =
      programs[id];
    const tuition = full ? fee : fee * years;
    const amount = livingByProgram.get(id) || "";
    const report = document.createElement("section");
    const officialCatalog = guide(catalogs[language === "Chinese" ? 3 : level]);
    report.id = "paper6";
    const checks = (step) =>
      checklist(id, step, level, language)
        .map(
          (label, i) =>
            "<li><b>" +
            (checked.has(id + "-" + step + "-" + i) ? "✓" : "") +
            "</b>" +
            label +
            "</li>",
        )
        .join("");
    report.innerHTML = `<div class="sheet6">Zhejiang University <span>2027 &nbsp; / &nbsp; My study plan</span></div>
    <h1>${name}</h1><p>${[levels[level], language, years + " years", place, field].filter(Boolean).join(" &nbsp;·&nbsp; ")}</p>
    <h2>Budget in Chinese yuan</h2>
    <dl><div><dt>Tuition for ${years} years ${full ? "(flat rate)" : "at " + money(fee) + " per year"}</dt><dd>${money(tuition)}</dd></div>
    <div><dt>Housing, food and transport${amount ? " at " + money(+amount) + " per month" : ""}</dt><dd>${amount ? money(+amount * years * 12) : "Not estimated"}</dd></div>
    <div><dt>${amount ? "Estimated total" : "Tuition only"}</dt><dd>${money(tuition + Number(amount) * 12 * years)}</dd></div></dl>
    <p>Assumes constant tuition and 12 months of living expenses per year. Insurance, application fees, travel and scholarships are excluded.</p>
    <div class="paper-checks"><div><h2>Requirements to check</h2><ul>${checks(1)}</ul></div>
    <div><h2>Before submitting</h2><ul>${checks(3)}</ul></div></div>
    <h2>Talk it over</h2>
    <p>Which costs can we cover? Which entry requirements still need confirmation?</p>
    <h2>Verify with Zhejiang University</h2>
    <p>Program catalog &nbsp; <a href="${officialCatalog}">${officialCatalog}</a><br>Application guide &nbsp; <a href="${guide(95466 + level)}">${guide(95466 + level)}</a></p>
    <p class="paper-note">Personal planning worksheet from an independent redesign. This is not an application or an offer of admission.</p>`;
    $("#paper6")?.remove();
    document.body.append(report);
    document.body.classList.add("printing6");
    const done = () => {
      document.body.classList.remove("printing6");
      report.remove();
    };
    window.addEventListener("afterprint", done, { once: true });
    window.print();
  }
  function renderTool() {
    const id = choices[cycle],
      [name, , language, field, years, fee, campus, total] = programs[id];
    monthly = livingByProgram.get(id) || "";
    const tuition = total ? fee : fee * years,
      months = years * 12;
    tool.innerHTML = `<div class="plan-label"><span>${["Program profile", "Requirements", "Cost estimate", "Final checks"][step]}</span>0${step + 1} / 04</div>
   <label class="picker"><span class="picked">${name}</span>${icon("down")}
    <select aria-label="Selected program" id="pick">${programs.map(([title, n], j) => (cycle === n ? '<option value="' + j + '" ' + (id === j ? "selected" : "") + ">" + title + "</option>" : "")).join("")}</select>
   </label><div class="plan-content"></div>`;
    $("#pick").onchange = (e) => {
      choices[cycle] = Number(e.target.value);
      renderTool();
      $("#pick").focus({ preventScroll: true });
    };
    const content = $(".plan-content");
    const row = (k, v) =>
      `<div class="cost-row"><span>${k}</span><strong>${v}</strong></div>`;
    const note = (text) => `<p class="plan-note">${text}</p>`;
    if (step === 0) {
      content.innerHTML =
        row("Language", language) +
        row("Duration", years + " years") +
        row(campus ? "Location" : "Field", campus || field) +
        row(total ? "Full tuition" : "Annual tuition", money(fee)) +
        link("Program details", "programs.html?id=" + id);
    } else if (step === 2) {
      content.innerHTML =
        row("Tuition · " + years + " years", money(tuition)) +
        `<label class="living">Monthly living costs (RMB)<input inputmode="decimal" type="number" id="monthly" value="${monthly}" placeholder="Enter your estimate" min="0" max="10000000" step="0.01"></label>` +
        row(
          "Living costs · " + months + " months",
          '<span id="living-cost">—</span>',
        ) +
        `<output for="monthly" aria-live="polite" id="sum"></output>` +
        note(
          id === 0 ? "Assumes constant fees and 12 months per year. Excludes the RMB 800 application fee, medical insurance (RMB 800 per year), travel and scholarships." :
          "In Chinese yuan. Assumes constant fees and 12 months per year. Excludes insurance, travel and scholarships.",
        );
      const input = $("#monthly");
      input.oninput = () => {
        monthly = input.value;
        livingByProgram.set(
          id,
          input.validity.valid ? safeMonthly(monthly) : "",
        );
        const valid = input.validity.valid,
          costs = Number(monthly) * months;
        $("#living-cost").textContent = valid && monthly ? money(costs) : "—";
        $("#sum").innerHTML = valid
          ? `<span>${monthly ? "Estimated total" : "Tuition only"}</span><b>${money(tuition + costs)}</b>`
          : "<span>Enter a nonnegative amount up to ¥10,000,000 with at most two decimal places.</span>";
      };
      input.oninput();
    } else {
      const items = checklist(id, step, cycle, language);
      content.innerHTML =
        items
          .map(
            (item, i) =>
              `<label class="plan-check"><input type="checkbox" value="${id}-${step}-${i}" ${checked.has(id + "-" + step + "-" + i) ? "checked" : ""}>${item}</label>`,
          )
          .join("") +
        `<output id="complete" aria-live="polite"></output>` +
        note(
          step === 3
            ? "Only the ZJU portal can receive an application."
            : entryFor(id)?.note || "Preparation notes for 2027. Confirm all requirements in the official guide.",
        );
      const boxes = all(".plan-check input");
      const update = () =>
        ($("#complete").textContent =
          boxes.filter((x) => x.checked).length +
          " of " +
          items.length +
          " checked");
      boxes.forEach(
        (box) =>
          (box.onchange = () => {
            if (box.checked) checked.add(box.value);
            else checked.delete(box.value);
            update();
          }),
      );
      update();
    }
    if (step === 0 && monthly) {
      content.insertAdjacentHTML(
        "beforeend",
        '<p class="plan-note carry6">' +
          money(+monthly) +
          " per month for living expenses carried over from your comparison. You can edit this in Budget.</p>",
      );
    }
    if (step === 2 || step === 3) {
      const save = document.createElement("button");
      save.className = "print6";
      save.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/></svg>Print or save my plan';
      save.onclick = () => {
        if (!$("#monthly") || $("#monthly").reportValidity()) printPlan();
      };
      content.append(save);
    }
  }
  function positionTool() {
    if (compact.matches) $("#detail" + step).append(tool);
    else $("#process").prepend(tool);
  }
  compact.addEventListener("change", positionTool);
  function updateRoute() {
    const level = levels[cycle];
    const ctas = [
      [
        [
          "Find a " +
            ["bachelor’s", "master’s", "doctoral"][cycle] +
            " program",
          "programs.html?level=" + encodeURIComponent(level) + "#finder",
        ],
      ],
      [
        [level + " guide", guide(95466 + cycle)],
        ["Questions", guide(cycle ? 95547 : 95546)],
      ],
      [
        ["Fees", guide(95501)],
        ["Scholarships", guide(95568 + cycle * 3)],
        ["Housing", guide(95504)],
      ],
      [
        ["Application portal", "https://intlstudent.zju.edu.cn/#/login"],
        ["Contact us", guide(95507)],
      ],
    ];
    tabs.forEach((btn, j) => btn.setAttribute("aria-pressed", cycle === j));
    $(".chapters").innerHTML = panels
      .map(
        ([title, txt], i) =>
          `<article><h3><button aria-expanded="${i === step}" aria-controls="detail${i}${i === step ? " route-picture" : ""}"><small>0${i + 1}</small>${title}<i></i></button></h3><div class="guide-detail" id="detail${i}" ${i === step ? "" : "hidden"}><p>${Array.isArray(txt) ? txt[cycle] : txt}</p>${ctas[i].map((a) => link(...a)).join("")}</div></article>`,
      )
      .join("");
    positionTool();
    renderTool();
    all(".chapters h3 button").forEach((btn, i) => {
      if (i === step) btn.setAttribute("aria-disabled", "true");
      btn.onclick = () => {
        if (i === step) return;
        step = i;
        updateRoute();
        const target = all(".chapters h3 button")[i];
        target.focus({ preventScroll: true });
        if (compact.matches || $("#process").getBoundingClientRect().top < -75)
          (compact.matches ? target : $("#process")).scrollIntoView({
            block: "start",
          });
      };
    });
  }
  tabs.forEach(
    (btn, j) =>
      (btn.onclick = () => {
        cycle = j;
        updateRoute();
      }),
  );
  updateRoute();
}

// One timer per visible sequence. Pre-decode before changing the text or the photo.
function sequence(root, button, ms, prepare, advance) {
  const quiet = matchMedia("(prefers-reduced-motion:reduce)");
  let enabled = !quiet.matches && !navigator.connection?.saveData,
    visible = false,
    timer,
    ahead,
    revision = 0;
  const active = () =>
    enabled &&
    visible &&
    !document.hidden &&
    !dialog.open &&
    !document.body.classList.contains("touring");
  function sync() {
    clearTimeout(timer);
    clearTimeout(ahead);
    const id = ++revision;
    const label = (enabled ? "Pause " : "Play ") + button.dataset.subject;
    button.title = label;
    root.dataset.running = String(active());
    button.setAttribute("aria-label", label);
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      (enabled
        ? '<path d="M8 5v14M16 5v14" stroke-width="3"/>'
        : '<path fill="currentColor" d="M7 4l12 8-12 8Z"/>') +
      "</svg>";
    if (!active()) return;
    ahead = setTimeout(() => prepare?.(), ms * 0.35);
    timer = setTimeout(async () => {
      if (!active() || id !== revision) return;
      try {
        await advance(() => id === revision && active());
      } finally {
        if (id === revision) sync();
      }
    }, ms);
  }
  function set(v) {
    enabled = v;
    sync();
  }
  button.addEventListener("click", () => set(!enabled));
  new IntersectionObserver(
    ([entry]) => {
      const now = entry.isIntersecting && entry.intersectionRatio >= 0.18;
      if (visible !== now) {
        visible = now;
        sync();
      }
    },
    { threshold: [0, 0.18] },
  ).observe(root);
  new MutationObserver(sync).observe(dialog, {
    attributes: true,
    attributeFilter: ["open"],
  });
  document.addEventListener("visibilitychange", sync);
  quiet.addEventListener("change", () => set(!quiet.matches));
  root.addEventListener("introend", sync);
  root.addEventListener("introstart", sync);
  sync();
  return { sync, pause: () => set(false) };
}
