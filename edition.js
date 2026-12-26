(() => {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const url = (name) => "places.html?city=" + name;
  const sites = {
    Hangzhou: {
      zh: "杭州",
      cover: "city-hills",
      head: "Five campuses in the provincial capital",
      campuses: ["Zijingang", "Yuquan", "Xixi", "Huajiachi", "Zhijiang"],
      main: "city-bridge",
      caption: "A boat passing under the bridge in Hangzhou",
      title: "From the lake to the canal",
      text: "Hangzhou sits at the southern end of the Grand Canal. To the west, wooded hills wrap around West Lake. Yuquan Campus is close to the botanical garden on the lake side of town. Further south, the buildings of Zhijiang Campus look over the Qiantang River.",
      why: "Hangzhou has a long history of trade. Tea still moves down from the hills, while companies such as Alibaba have made the city a centre for online commerce.",
      details: [
        [
          "city-harvest",
          "Longjing tea",
          "Every spring, growers hand-pick the new leaves on the hills around West Lake.",
        ],
        [
          "city-temple",
          "Tiled courtyards",
          "Look up in the sheltered walkways to see the carved beams beneath the eaves.",
        ],
        [
          "city-river",
          "The Qiantang waterfront",
          "Across the water, the curved roof of the Olympic Sports Centre breaks up the skyline.",
        ],
      ],
    },
    Haining: {
      zh: "海宁",
      cover: "atlas-orchard",
      head: "Home of the International Campus",
      campuses: ["Haining"],
      main: "atlas-clock",
      caption: "The clock tower on the International Campus",
      title: "A campus in a textile town",
      text: "Haining sits on the north bank of the Qiantang River. Its industries grew around leather, knitting and home textiles. Today local manufacturers also work in fashion and new textile materials.",
      why: "Between the wetlands and Juanhu Lake, ZJU’s business school shares the grounds with joint institutes formed with the University of Edinburgh and the University of Illinois Urbana-Champaign. This is where students study Global Communication and Management.",
      details: [
        [
          "atlas-lane",
          "The salt town",
          "The name Yanguan dates back to the officials who managed the salt trade here. Canals still run between the tiled roofs.",
        ],
        [
          "atlas-tide",
          "A wave upriver",
          "At Yanguan, the incoming tide forms a moving wall of water. Visitors watch from the viewing areas along the riverbank.",
        ],
        [
          "atlas-festival",
          "Light through paper",
          "The makers of Xiashi lanterns shape bamboo, wire and Xuan paper into intricate animals and miniature pavilions.",
        ],
      ],
    },
    Zhoushan: {
      zh: "舟山",
      cover: "campus-zhoushan",
      head: "Home of the Ocean College",
      campuses: ["Zhoushan"],
      main: "ph24",
      caption: "Zhejiang University, Zhoushan Campus",
      title: "A classroom by the sea",
      text: "Where the Yangtze meets the East China Sea, the city of Zhoushan spreads across an archipelago. ZJU’s Ocean College brings marine science and ocean engineering to this stretch of coast.",
      why: "The islands offer two views of the same water. Near the terminals, ships move goods between continents. Out on Shengsi, the rhythm of the day follows the beach and the coastal road.",
      details: [
        [
          "atlas-port",
          "Jintang Island",
          "At Dapukou Container Terminal, driverless trucks carry containers between the yard and the ships.",
        ],
        [
          "atlas-coast",
          "The island road",
          "The 2.8-kilometre Zuoan Coastal Road traces the shoreline of the Shengsi Islands.",
        ],
        [
          "atlas-beach",
          "Jihu Beach",
          "A stretch of sand just over two kilometres long opens onto the East China Sea.",
        ],
      ],
    },
  };
  const names = Object.keys(sites);
  const plate = (k, sizes, extra = "") =>
    `<button type="button" class="plate ${extra}" data-plate="${k}" aria-label="Enlarge ${escapeText(archive[k].title)}">${frame(k, "", sizes)}<span aria-hidden="true">+</span></button>`;
  function cities(mode = "") {
    return `<section id="territory" class="territory ${mode}" aria-label="Zhejiang city guide"><div class="edit-heading"><h2>Three cities, one university</h2>${link("City guide", url("Hangzhou"))}</div><div class="trio">${names.map((n) => `<a href="${url(n)}">${frame(sites[n].cover, "", "(max-width:720px) 100vw, 42vw")}<div class="citycard"><span lang="zh">${sites[n].zh}</span><h3>${n} ${icon("next")}</h3><p>${sites[n].head}</p></div></a>`).join("")}</div></section>`;
  }
  if (page === "places") {
    const city = names.find((n) => n === params.get("city")) || names[0],
      d = sites[city],
      next = names[(names.indexOf(city) + 1) % 3];
    document.title = city + " · Zhejiang University city guide";
    $("#cities").innerHTML =
      `<section class="place-cover">${frame(d.cover, "", "100vw", true)}
 <div class="place-intro"><span lang="zh">${d.zh}</span><h1>${city}</h1><p>${d.head}</p></div>
 <nav aria-label="Choose a city">${names.map((n) => `<a href="${url(n)}" ${n === city ? 'aria-current="page"' : ""}>${n}</a>`).join("")}</nav></section>
 <section class="edition-story"><div>${tag("Zhejiang province")}<h2>${d.title}</h2><p>${d.text}</p><p>${d.why}</p>
 <div class="visits">${d.campuses.map((n) => link(n + " Campus", "campuses.html?place=" + n)).join("")}</div></div><figure>${plate(d.main, "(max-width:740px) 90vw, 42vw")}<figcaption>${d.caption}</figcaption></figure></section>
 <section class="field-notes"><div class="edit-heading"><h2>Beyond campus</h2>${link("More photos", "photos.html?topic=" + city)}</div><div class="folios">${d.details.map(([key, h, desc]) => `<article>${plate(key, "(max-width:740px) 88vw,28vw")}<h3>${h}</h3><p>${desc}</p></article>`).join("")}</div></section>
 <a class="city-next" href="${url(next)}">${frame(sites[next].cover, "", "100vw")}<span>Next city</span><strong>${next} ${icon("next")}</strong></a>`;
  }
  if (page === "index") {
    $("#discover").insertAdjacentHTML("afterend", cities());
    const top = $("#hero");
    $(".rail").insertAdjacentHTML(
      "beforebegin",
      '<div class="slide-meter" aria-hidden="true"></div>',
    );
    const updateMeter = () => {
      const m = $(".slide-meter");
      m.getAnimations().forEach((a) => a.cancel());
      if (top.dataset.running === "true" && !reduced.matches)
        m.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
          duration: 4200,
          fill: "both",
        });
    };
    new MutationObserver(updateMeter).observe(top, {
      attributes: true,
      attributeFilter: ["data-running"],
    });
    updateMeter();
  }
  if (page === "about") {
    $("#hangzhou").insertAdjacentHTML(
      "afterend",
      `<section class="edition-story"><div>${tag("Haining · 2016 onwards")}<h2>Building a campus</h2><p>When the first students arrived in Haining in 2016, a new kind of campus was taking shape around them. ZJU and its partners in Edinburgh and Illinois brought students together to study medicine and engineering.</p><p>ZJU began setting up its International Business School in 2018 and formally established it in 2020. Today, the same lakeside paths lead to classes in finance and communication.</p>${link("Haining city guide", url("Haining"))}</div><figure>${plate("atlas-ground", "46vw")}<figcaption>From the International Campus anniversary archive</figcaption></figure></section>`,
    );
  }
  const stories = {
    programs: [
      "Business in Haining",
      "What makes a product travel?",
      "Suppose a brand wants to take a local product overseas. How should it price the product? Which parts of its story will make sense to a new audience?",
      "In Global Communication and Management, students approach questions like these through International Trade, Marketing and Cross-cultural Communication. Case studies and projects lead up to an individual dissertation.",
      "atlas-workshop",
      "Inside a ZIBS workshop",
      "Explore the degree",
      "programs.html?id=0",
      "Course list",
      "https://zibs.zju.edu.cn/enzibs/82362/list.htm",
    ],
    research: [
      "Business research",
      "Hidden champions",
      "A supplier can lead the global market for a single part and still be unknown to the people who buy the finished product. How does a firm build that lead?",
      "In 2021, ZJU established the International Research Center for Hidden Champions in Haining. Researchers there work with the International Business School, the School of Management and the National Institute of Innovation Management.",
      "atlas-lesson",
      "A lecture at the International Campus, Haining",
      "Visit the research centre",
      "https://www.intl.zju.edu.cn/en/node/11605",
      "Business studies",
      "programs.html#business",
    ],
    campuses: [
      "Student life",
      "After class in Haining",
      "At the business school’s cultural fair, students introduce visitors to games and traditions from home. On other days, a basketball game or a student council event offers a chance to meet people from another course.",
      "At the ZIBS Innovation Center, students developing business ideas can explore start-up training and project incubation.",
      "atlas-board",
      "A student activity at the business school",
      "Clubs and societies",
      "https://www.intl.zju.edu.cn/en/compus-life/engaging-at-intl-campus",
      "Innovation Center",
      "https://zibs.zju.edu.cn/enzibs/84353/list.htm",
    ],
    admissions: [
      "Before you arrive",
      "Where will you live?",
      "This guide covers seven campuses across three cities. Check the location of your degree before comparing residences. Some programs have other teaching sites, including Yiwu.",
      "Global Communication and Management, for example, is taught in Haining. If you’re comparing programs, check the location beside each name in the program index.",
      "atlas-red",
      "The International Campus in Haining",
      "Visit the residences",
      "campuses.html#housing",
      "Explore the cities",
      "places.html",
    ],
  };
  if (stories[page]) {
    const [eyebrow, title, first, second, key, caption, cta, href, cta2, url2] =
        stories[page],
      id =
        page === "campuses"
          ? "clubs"
          : page === "admissions"
            ? "arrival"
            : "business";
    const mount = page === "admissions" ? $(".apply") : $(".album");
    mount.insertAdjacentHTML(
      "beforebegin",
      `<section class="edition-story ${page}-story" id="${id}"><div>${tag(eyebrow)}<h2>${title}</h2><p>${first}</p><p>${second}</p><div class="visits">${link(cta, href)}${link(cta2, url2)}</div></div><figure>${plate(key, "(max-width:740px) 90vw,43vw")}<figcaption>${caption}</figcaption></figure></section>`,
    );
  }
  if (page === "campuses") {
    const walk = [
      ["commons-1", "On the metro", "Look for 浙大紫金港 on Line 5. The station takes its name from ZJU’s main campus in northwest Hangzhou."],
      ["commons-3", "In the lecture hall", "In the west teaching area, students bring laptops to an Advanced Data Structures class."],
      ["commons-13", "A pause in the museum", "At the Museum of Art and Archaeology, a single pine stands in a courtyard between the galleries."],
    ];
    $("#housing").insertAdjacentHTML("afterend", `<section id="zijingang" class="field-notes">
      <div class="edit-heading"><h2>A day at Zijingang</h2>${link("Zijingang photos", "photos.html?topic=Zijingang")}</div>
      <div class="folios">${walk.map(([key,title,caption])=>`<article>${plate(key,"(max-width:740px) 88vw,28vw")}<h3>${title}</h3><p>${caption}</p></article>`).join("")}</div>
    </section>`);
    $(".album").insertAdjacentHTML("afterend", cities("campus-cities"));
  }
  if (page === "photos") {
    $(".archive-lead h1").insertAdjacentHTML(
      "afterend",
      '<a class="to-places" href="places.html">City guide ' +
        icon("next") +
        "</a>",
    );
  }
  if (page === "programs") {
    $(".study-actions").insertAdjacentHTML(
      "beforeend",
      '<a href="#business">Business in Haining ' + icon("down") + "</a>",
    );
  }
  if (page === "research") {
    $(".r-bottom").insertAdjacentHTML(
      "beforeend",
      link("Business research", "#business"),
    );
  }
  if (page === "index") {
    const journal = document.createElement("section");
    journal.className = "journal";
    const keys = [...album[1]];
    const row = (list) =>
      `<div class="rolling"><div class="ribbon">${list.map((k) => plate(k, "(max-width:760px) 57vw,26vw")).join("")}</div></div>`;
    journal.innerHTML = `<div class="edit-heading"><h2>Life at Zhejiang</h2><div><button class="circle wall-control" aria-label="Pause photographs"></button>${link("Photo journal", "photos.html")}</div></div>${row(keys.slice(0, 8))}${row(keys.slice(8))}`;
    $("main").append(journal);
    const control = $(".wall-control");
    let paused = reduced.matches || navigator.connection?.saveData;
    function render() {
      journal.classList.toggle("paused", !!paused);
      journal.classList.toggle(
        "still-grid",
        reduced.matches || journal.matches(":has([data-plate]:focus-visible)"),
      );
      control.setAttribute(
        "aria-label",
        paused ? "Play photographs" : "Pause photographs",
      );
      control.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${paused ? '<path d="M7 4l12 8-12 8Z" fill="currentColor"/>' : '<path stroke-width="3" d="M8 5v14M16 5v14"/>'}</svg>`;
    }
    const observe = new IntersectionObserver(
      ([e]) => journal.classList.toggle("live", e.isIntersecting),
      { rootMargin: "150px" },
    );
    observe.observe(journal);
    control.onclick = () => {
      paused = !paused;
      render();
    };
    journal.addEventListener("focusin", (e) => {
      if (
        e.target.closest("[data-plate]") &&
        e.target.matches(":focus-visible")
      ) {
        paused = true;
        render();
      }
    });
    reduced.addEventListener("change", (e) => {
      paused = e.matches;
      render();
    });
    render();
  }
  if (page === "programs") {
    const lesson = [
      [
        "Customer",
        "Marketing",
        "A tea shop wants to introduce Longjing abroad. Would you start with specialty cafés or people buying gifts?",
        "Cafés may reorder every month but need a reliable supply. Gift buyers may pay more per box, with demand concentrated around holidays.",
        "city-terraces",
      ],
      [
        "Price",
        "International Trade",
        "A shop pays ¥60 for a box of tea. Shipping and duties add ¥15. Can it keep a 25% gross margin at ¥95?",
        "That leaves ¥20 on a ¥95 sale, about 21%. A price of ¥100 would leave ¥25 on each sale, exactly 25% before other expenses.",
        "city-road",
      ],
      [
        "Story",
        "Cross-cultural Communication",
        "Which part of the story will make sense to someone who has never heard of Longjing?",
        "Try two descriptions. One begins with the spring harvest in Hangzhou, the other with how the tea tastes. Ask buyers what they remember the next day.",
        "city-harvest",
      ],
    ];
    const brief = document.createElement("section");
    brief.id = "tea";
    brief.className = "casebook";
    brief.innerHTML = `<div class="case-photo"></div><div class="case-notes">${tag("Illustrative case · Hangzhou")}<h2>Taking Longjing tea abroad</h2>
 <div class="caseoptions" role="group" aria-label="Choose a decision">${lesson.map(([label]) => "<button>" + label + "</button>").join("")}</div><div class="question" aria-live="polite"></div><small>Independent example using courses from the <a href="https://zibs.zju.edu.cn/enzibs/82362/list.htm">GCM curriculum ↗</a>. Figures are hypothetical.</small></div>`;
    $("#business").after(brief);
    let step;
    function select(i) {
      if (step === i) return;
      step = i;
      const [, course, q, a, k] = lesson[i];
      all(".caseoptions button").forEach((btn, n) =>
        btn.setAttribute("aria-pressed", n === i),
      );
      $(".question").innerHTML =
        `<h3>${course}</h3><p>${q}</p><details><summary>Consider one answer</summary><p>${a}</p></details>`;
      const holder = document.createElement("div");
      holder.innerHTML = frame(k, "", "(max-width:760px) 100vw, 48vw");
      const img = holder.firstElementChild,
        stage = $(".case-photo");
      if (!stage.firstChild) stage.append(img);
      else {
        img.loading = "eager";
        img
          .decode()
          .then(() => {
            if (step !== i) return;
            stage.replaceChildren(img);
            if (!reduced.matches)
              img.animate(
                [
                  { opacity: 0.35, scale: 1.035 },
                  { opacity: 1, scale: 1 },
                ],
                { duration: 580, easing: "ease-out" },
              );
          })
          .catch(() => {});
      }
    }
    all(".caseoptions button").forEach(
      (btn, i) => (btn.onclick = () => select(i)),
    );
    select(0);
  }

  // Keep every gallery accessible with arrow buttons, a pause control and the existing photo viewer.
  const reel = $(".reel");
  if (reel && page !== "campuses") {
    const pause = document.createElement("button");
    pause.className = "circle ambient";
    pause.dataset.subject = "photo gallery";
    $(".photos-nav").prepend(pause);
    const autoplay = sequence(reel, pause, 3900, null, () =>
      $(".photos-nav .nextPhoto").click(),
    );
    for (const evt of ["focusin", "pointerdown", "wheel"])
      reel.addEventListener(evt, autoplay.pause, { passive: true });
    $(".photos-nav").addEventListener("click", (e) => {
      if (e.isTrusted && !pause.contains(e.target)) autoplay.pause();
    });
  }
  if (!reduced.matches) {
    const show = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          show.unobserve(target);
          if (reduced.matches) return;
          const group = target.matches(".trio,.folios,.home-photos")
            ? [...target.children]
            : [target];
          group.forEach((el, i) => {
            const picture = el.matches(
              ".trio>a,figure,.pair-main,.plate,.field",
            );
            el.animate(
              picture
                ? [
                    {
                      clipPath: "inset(0 0 52% 0)",
                      transform: "translateY(34px)",
                    },
                    { clipPath: "inset(0)", transform: "translateY(0)" },
                  ]
                : [
                    { opacity: 0.1, transform: "translateY(36px)" },
                    { opacity: 1, transform: "translateY(0)" },
                  ],
              {
                duration: picture ? 1050 : 770,
                delay: 100 * i,
                easing: "cubic-bezier(.18,.75,.25,1)",
                fill: "backwards",
              },
            );
          });
        }),
      { threshold: 0.1 },
    );
    all(
      ".trio,.folios,.home-photos,.edit-heading,.edition-story>div,.edition-story>figure,.field,.study-title,.cost-title,.city-next strong",
    ).forEach((el) => show.observe(el));
  }
  if (
    ["#business", "#clubs", "#arrival", "#territory", "#tea", "#zijingang"].includes(
      location.hash,
    )
  )
    requestAnimationFrame(() =>
      $(location.hash)?.scrollIntoView({ behavior: "instant" }),
    );
})();
