(() => {
  if (page !== "admissions") return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const stepNames = ["Program", "Requirements", "Budget", "Apply"];
  const pictures = ["campus-clock", "campus-arches", "atlas-hall"];
  const levelBtns = all(".degrees button");
  const planner = $("#route-picture"),
    steps = $(".chapters"),
    process = $("#process");
  const frontEl = $(".front");
  const cover = document.createElement("section");
  cover.className = "ad-cover";
  cover.innerHTML = `
   <div class="ad-lead">${tag("2027 entry")}
    <h1>International<br><em>admissions</em></h1>
    <div class="ad-switch" role="group" aria-label="Choose your degree">${levels.map((label, i) => `<button aria-pressed="${i === 0}">${label}</button>`).join("")}</div>
    <a href="#plan" class="ad-go">Plan my application ${icon("down")}</a>
   </div>
   <div class="ad-deck">
    <div class="ad-stack" role="group" aria-label="Application guides">
     ${levels
       .map(
         (
           label,
           i,
         ) => `<button type="button" class="ad-guide" data-book="${i}" aria-label="Select ${label} guide" aria-pressed="${i === 0}">
      <span class="ad-book" aria-hidden="true">
       <span class="ad-jacket" style="background-image:url(assets/thumb/${pictures[i]}.webp)">
         ${frame(pictures[i], "", "(max-width:740px) 60vw, 40vw", true)}
         <span class="ad-print"><span>Zhejiang University</span><span>2027</span></span>
       </span>
       <span class="ad-binding"><small>Application guide</small><strong>${label}</strong><img src="assets/seal.png" alt=""></span>
      </span>
     </button>`,
       )
       .join("")}
    </div>
   </div>`;
  frontEl.replaceWith(cover);
  const stack = $(".ad-stack"),
    guides = all(".ad-guide"),
    selectors = all(".ad-switch button");
  let level = -1;
  const order = [1, 0, 2]; // left to right on the shelf
  function preview(i = level) {
    stack.dataset.front = i;
    guides.forEach((book, n) => {
      book.classList.toggle("foremost", n === i);
      selectors[n].classList.toggle("foremost", n === i);
    });
  }
  function showGuide(i) {
    level = i;
    guides.forEach((book, n) => {
      book.setAttribute("aria-pressed", n === level);
      book.setAttribute(
        "aria-label",
        (n === level ? "Open " : "Select ") +
          levels[n] +
          (n === level ? " planner" : " guide"),
      );
      selectors[n].setAttribute("aria-pressed", n === level);
    });
    $(".ad-go").setAttribute(
      "aria-label",
      "Plan my " + levels[i] + " application",
    );
    preview();
  }
  function select(i) {
    if (level !== i) levelBtns[i].click();
    else preview();
  }
  levelBtns.forEach((b, i) => b.addEventListener("click", () => showGuide(i)));
  selectors.forEach((b, i) => {
    b.onclick = () => select(i);
    b.onpointerenter = (e) => {
      if (e.pointerType === "mouse") preview(i);
    };
    b.onpointerleave = (e) => {
      if (e.pointerType === "mouse") preview();
    };
    b.onfocus = () => {
      if (b.matches(":focus-visible")) preview(i);
    };
    b.onblur = () => preview();
  });
  // Each button keeps its original hit area while its cover moves forward.
  // Browsing the stack never edits the planner until a degree is selected.
  let swiped = false,
    origin = null;
  guides.forEach((book, i) => {
    book.onpointerenter = (e) => {
      if (e.pointerType === "mouse") preview(i);
    };
    book.onpointerleave = (e) => {
      if (e.pointerType === "mouse") preview();
    };
    book.onfocus = () => {
      if (book.matches(":focus-visible")) preview(i);
    };
    book.onblur = () => preview();
    book.onclick = (e) => {
      if (swiped && e.detail) return;
      if (level === i) $(".ad-go").click();
      else select(i);
    };
    book.onkeydown = (e) => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      e.preventDefault();
      const next =
        order[
          (order.indexOf(i) + (e.key === "ArrowRight" ? 1 : 2)) % order.length
        ];
      guides[next].focus({ preventScroll: true });
      preview(next);
    };
  });
  stack.addEventListener("pointerdown", (e) => {
    swiped = false;
    origin = e.pointerType !== "mouse" ? [e.clientX, e.clientY] : null;
  });
  stack.addEventListener("pointercancel", () => {
    origin = null;
  });
  stack.addEventListener("pointerup", (e) => {
    if (!origin) return;
    const dx = e.clientX - origin[0],
      dy = e.clientY - origin[1];
    origin = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped = true;
      select(order[(order.indexOf(level) + (dx < 0 ? 1 : 2)) % 3]);
    }
  });
  cover.onpointermove = (e) => {
    if (e.pointerType !== "mouse" || reduce.matches) return;
    const b = cover.getBoundingClientRect();
    stack.style.setProperty(
      "--ry",
      ((e.clientX - b.left) / b.width - 0.55) * 10 + "deg",
    );
    stack.style.setProperty(
      "--rx",
      (0.5 - (e.clientY - b.top) / b.height) * 8 + "deg",
    );
  };
  cover.onpointerleave = () => {
    stack.style.removeProperty("--rx");
    stack.style.removeProperty("--ry");
  };
  let scheduled = false;
  const drift = () => {
    scheduled = false;
    if (scrollY <= cover.offsetHeight + 80)
      stack.parentElement.style.translate = reduce.matches
        ? ""
        : "0 " + Math.round(scrollY * 0.12) + "px";
  };
  addEventListener(
    "scroll",
    () => {
      if (!scheduled) {
        requestAnimationFrame(drift);
        scheduled = true;
      }
    },
    { passive: true },
  );
  reduce.addEventListener("change", drift);
  showGuide(0);

  const art = [
    "M6 21Q24 14 45 25Q66 14 84 21V67Q64 59 45 71Q26 59 6 67ZM45 25V71M14 30Q24 26 35 32M14 39Q24 35 35 41M14 48Q24 44 35 50M55 33Q65 26 76 30M55 42Q65 35 76 39M55 51Q65 44 76 48",
    "M52 10H19V80H70V28L52 10V28H70M28 34L32 38L39 29M46 35H59M28 49L32 53L39 44M46 50H59M28 64L32 68L39 59M46 65H59",
    "M45 8A37 37 0 1 1 44.99 8M45 14A31 31 0 1 1 44.99 14M32 29L45 45L58 29M45 45V65M32 46H58M32 54H58",
    "M6 22H84V69H6ZM6 22L45 52L84 22M6 69L34 44M84 69L56 44",
  ];
  const small = matchMedia("(max-width:900px)");
  const movePlan = () => {
    if (
      !small.matches &&
      planner.parentElement === process &&
      planner.previousElementSibling !== steps
    )
      process.append(planner);
  };
  function designStep() {
    const buttons = all(".chapters h3 button");
    const active = buttons.findIndex(
      (b) => b.getAttribute("aria-expanded") === "true",
    );
    if (active < 0 || buttons[active].hasAttribute("data-renamed")) return;
    const pane = $("#detail" + active);
    buttons.forEach((b, i) => {
      const title = b.childNodes[1].textContent;
      b.setAttribute("aria-label", title);
      b.dataset.renamed = "true";
      b.innerHTML = `<small>0${i + 1}</small><span>${stepNames[i]}</span>`;
      if (i === active) {
        pane.insertAdjacentHTML(
          "afterbegin",
          `<svg viewBox="0 0 90 90" aria-hidden="true" class="ad-drawing"><path pathLength="1" d="${art[i]}"/></svg><h3 class="ad-head">${title}</h3>`,
        );
        b.setAttribute("aria-current", "step");
      }
      b.classList.toggle("ad-past", i < active);
    });
    process.style.setProperty("--through", active / 3);
    movePlan();
  }
  function designTool() {
    const content = $(".plan-content");
    if (!content || content.querySelector(".ad-progress")) return;
    const input = $("#monthly");
    const progress = document.createElement("div");
    progress.className = "ad-progress";
    const checks = all(".plan-check input");
    if (input) {
      const profile = programs[Number($("#pick").value)];
      const tuition = profile[7] ? profile[5] : profile[4] * profile[5];
      input.closest("label").before(progress);
      progress.innerHTML =
        '<div class="ad-meter"></div><div class="ad-readout"><span></span><span></span></div>';
      function recalc() {
        progress.hidden = !input.validity.valid;
        const percent =
          (100 * tuition) /
          (tuition + Number(input.value || 0) * 12 * profile[4]);
        progress.style.setProperty("--fill", percent / 100);
        const tuitionP = Math.round(percent);
        progress.querySelector("span").textContent = tuitionP + "% tuition";
        progress.querySelector("span+span").textContent =
          100 - tuitionP + "% living";
      }
      input.addEventListener("input", recalc);
      recalc();
    } else if (checks.length) {
      $("#complete").after(progress);
      progress.innerHTML = '<div class="ad-meter"></div>';
      const update = () =>
        progress.style.setProperty(
          "--fill",
          checks.filter((b) => b.checked).length / checks.length,
        );
      checks.forEach((b) => b.addEventListener("change", update));
      update();
    }
    const next =
      all(".chapters h3 button").findIndex(
        (b) => b.getAttribute("aria-expanded") === "true",
      ) + 1;
    if (next < 4) {
      const btn = document.createElement("button");
      btn.className = "ad-next";
      btn.innerHTML = "Next &nbsp;·&nbsp; " + stepNames[next] + icon("next");
      btn.onclick = () => all(".chapters h3 button")[next].click();
      content.append(btn);
    }
  }
  new MutationObserver(designStep).observe(steps, { childList: true });
  new MutationObserver(designTool).observe(planner, { childList: true });
  small.addEventListener("change", movePlan);
  designStep();
  designTool();
  const param = params.get("program") ?? params.get("id");
  if (param !== null && /^\d+$/.test(param) && programs[Number(param)]) {
    levelBtns[programs[Number(param)][1]].click();
    $("#pick").value = Number(param);
    $("#pick").dispatchEvent(new Event("change"));
  } else if (params.has("level")) {
    const i = levels.findIndex((l) =>
      l.toLowerCase().startsWith(params.get("level").toLowerCase().slice(0, 4)),
    );
    if (i >= 0) levelBtns[i].click();
  }
  if (location.hash === "#plan")
    requestAnimationFrame(() =>
      $("#plan").scrollIntoView({ behavior: "instant" }),
    );
})();

// An editable draft stays in the current tab. Nothing is sent by this tool.
(() => {
  const edits = new Map(),
    tool = $("#route-picture");
  function draft() {
    const id = Number($("#pick").value);
    const [name, level, language, field, years, fee, campus, full] =
      programs[id];
    const prompts = [
      [
        "Entry requirements",
        id === 0
          ? "The 2027 ZJU catalog lists a Duolingo English Test score of 120, while the ZIBS admissions page mentions IELTS Academic and TOEFL. Can I submit Duolingo for this intake? If so, are there any minimum subscores?"
          : language === "Chinese" && level === 0
          ? "The general guide for 2027 gives 28 February 2027 as the standard deadline, but the Chinese-taught program catalog mentions 2026. Could you confirm the closing date and time for this program?"
          : level === 0
          ? "Which exam subjects and language certificates should I prepare for this program?"
          : "Which academic documents should I prepare? Do I need a supervisor’s provisional acceptance before I apply?",
      ],
      [
        "Fees and funding",
        "Could you confirm whether the published tuition of RMB " +
          fee.toLocaleString("en-US") +
          " covers " +
          (full ? "the entire program" : "one academic year") +
          " and which additional fees are compulsory? Are there separate deadlines for scholarships?",
      ],
      [
        "Housing",
        "What accommodation options are available to first-year international students" +
          (campus ? " in " + campus : " in this program") +
          "? Could you point me to the current room rates and tell me when to apply for housing?",
      ],
    ];
    dialog.setAttribute("aria-label", "Draft a question for admissions");
    show(`<div class="ask6"><h2>Ask admissions</h2><p>Choose a topic and edit the draft. Copy it into your own email when you’re ready.</p>
    <label for="subject6">Topic</label><select id="subject6">${prompts.map(([title], i) => '<option value="' + i + '">' + title + "</option>").join("")}</select>
    <label for="letter6">Your message</label><textarea id="letter6" rows="9"></textarea>
    <div class="draft-actions"><button id="copy6">Copy message</button>${link("Contact details", guide(95507))}</div>
    <p role="status" id="draft-status">This page does not send email.</p></div>`);
    const box = $("#letter6"),
      topic = $("#subject6"),
      status = $("#draft-status");
    topic.value = $("#monthly") ? "1" : "0";
    const key = () => id + "-" + topic.value;
    function load() {
      box.value =
        edits.get(key()) ??
        "Dear Admissions Team,\n\nI’m considering the " +
          name +
          " program (" +
          levels[level] +
          ", taught in " +
          language +
          ") for 2027 entry.\n\n" +
          prompts[Number(topic.value)][1] +
          "\n\nThank you for your help.\n[Your name]";
      status.textContent = "This page does not send email.";
      $("#copy6").disabled = !box.value.trim();
    }
    topic.onchange = load;
    box.oninput = () => {
      edits.set(key(), box.value);
      status.textContent = "This page does not send email.";
      $("#copy6").disabled = !box.value.trim();
    };
    $("#copy6").onclick = async () => {
      try {
        await navigator.clipboard.writeText(box.value);
        status.textContent = "Copied. Add your name before sending.";
      } catch {
        box.focus();
        box.select();
        status.textContent =
          "Message selected. Use your device’s Copy command.";
      }
    };
    load();
    topic.focus({ preventScroll: true });
  }
  function addQuestion() {
    const el = $(".plan-content");
    if (
      !el ||
      el.querySelector(".ask-button") ||
      (!el.querySelector("#complete") && !el.querySelector("#monthly"))
    )
      return;
    const btn = document.createElement("button");
    btn.className = "ask-button";
    btn.innerHTML = "Draft a question " + icon("next");
    btn.onclick = draft;
    const active = $(".chapters [aria-expanded=true]");
    const pane =
      active &&
      $(
        "#detail" + active.getAttribute("aria-controls").match(/detail(\d)/)[1],
      );
    if (!pane || !pane.querySelector(".ask-button")) {
      if (pane) pane.querySelector("p").after(btn);
    }
  }
  new MutationObserver(addQuestion).observe(tool, { childList: true });
  addQuestion();
})();
