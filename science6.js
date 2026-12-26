(() => {
  if (page !== "research" || document.getElementById("r-lab")) return;
  const studies = [
    {
      data: stories[1],
      key: "study-fluorescence",
      title: "Inside a<br><em>living cell</em>",
      lead: "Lysosomes recycle material inside our cells. Once they release calcium, how do they fill up again?",
    },
    {
      data: stories[0],
      key: "study-solar-farm",
      title: "Stronger<br><em>solar cells</em>",
      lead: "Can tiny diamonds help a solar cell withstand thousands of hours of changing light?",
    },
  ];
  const main = $("#main"),
    album = $(".album");
  while (main.firstElementChild && main.firstElementChild !== album)
    main.firstElementChild.remove();
  main.insertAdjacentHTML(
    "afterbegin",
    `
   <section id="r-lab" aria-label="Research at Zhejiang University">
    <div class="r-scene">${studies.map((s, i) => `<img class="r-image" src="assets/${s.key}.webp" alt="${escapeText(archive[s.key].alt)}" fetchpriority="${i ? "low" : "high"}" aria-hidden="${!!i}">`).join("")}</div>
    <div class="r-topic">
     ${tag("Research at Zhejiang")}
     <div aria-live="polite" aria-atomic="true"><h1></h1><p></p></div>
     <a class="action" href="#r-study">See what they found ${icon("down")}</a>
    </div>
    <div class="r-strip">
      <div class="r-actions" role="group" aria-label="Select research field">${studies.map(({ data: [field] }, i) => `<button type="button"><small>0${i + 1}</small>${field}</button>`).join("")}</div>
      <a class="r-illustration" href="#" target="_blank" rel="noopener"></a>
    </div>
   </section>
   <section id="r-study" aria-label="Study findings">
    <div class="r-paper">
      <div class="r-text" aria-live="polite"><div class="tag"></div><h2></h2><p></p><a class="action">ZJU article ${icon("ext")}</a> <a class="action primary-paper" style="margin-left:1em">Science paper ${icon("ext")}</a></div>
      <figure class="r-lab-photo"><div></div><figcaption></figcaption></figure>
    </div>
    <div class="r-bottom"><button type="button" class="r-next"><span><small>Next study</small><span></span></span>${icon("next")}</button>
    <a href="${official}Headlines/list.htm" class="action">More university news ${icon("ext")}</a></div>
   </section>`,
  );
  const controls = all(".r-actions button"),
    images = all(".r-image");
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  let index = -1;
  function reveal(el, frames, duration = 650) {
    if (reduce.matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(frames, { duration, easing: "cubic-bezier(.2,.75,.17,1)" });
  }
  function choose(n) {
    if (index === n) return;
    index = n;
    const {
        key,
        data: [field, title, photo, copy, url],
        lead,
      } = studies[n],
      meta = archive[key],
      other = studies[1 - n];
    controls.forEach((b, i) => {
      b.setAttribute("aria-pressed", i === index);
      images[i].setAttribute("aria-hidden", i !== index);
    });
    $(".r-topic h1").innerHTML = studies[n].title;
    $(".r-topic p").textContent = lead;
    $(".r-text .tag").textContent = field;
    $(".r-text h2").textContent = title;
    $(".r-text p").textContent = copy;
    $(".r-text a").href = official + url;
    $(".primary-paper").href = "https://doi.org/10.1126/science." + (n ? "aeh3114" : "aeh3996");
    $(".r-lab-photo div").innerHTML = frame(
      photo,
      "",
      "(max-width:760px) 90vw, 48vw",
    );
    $(".r-lab-photo figcaption").textContent = archive[photo].credit;
    $(".r-next span span").textContent = other.data[0];
    const credit = $(".r-illustration");
    credit.href = meta.source;
    credit.innerHTML =
      "Illustration · " + escapeText(meta.credit) + " " + icon("ext");
    const rise = [
      { opacity: 0, transform: "translateY(22px)" },
      { opacity: 1, transform: "none" },
    ];
    reveal($(".r-topic [aria-live]"), rise);
    reveal($(".r-text"), rise);
    reveal(
      $(".r-lab-photo div"),
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
      830,
    );
  }
  controls.forEach((b, i) => {
    b.onclick = () => choose(i);
    b.onkeydown = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        controls[1 - i].focus();
        choose(1 - i);
      }
    };
  });
  $(".r-next").onclick = () => choose(1 - index);
  choose(0);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          io.disconnect();
          reveal(
            $(".r-lab-photo div"),
            [{ clipPath: "inset(16% 10% 16% 10%)" }, { clipPath: "inset(0)" }],
            1170,
          );
          reveal(
            $(".r-text"),
            [
              { opacity: 0.2, transform: "translateY(33px)" },
              { opacity: 1, transform: "none" },
            ],
            790,
          );
        }
      },
      { threshold: 0.13 },
    );
    io.observe($(".r-paper"));
  }
})();
