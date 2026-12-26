(() => {
  if (page !== "programs") return;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const finder = $("#finder");
  const groups = [
    ["Business", "z39", "88%"],
    ["Medicine", "campus-pipette", "47%"],
    ["Engineering", "city-river", "30%"],
    ["Humanities", "campus-calligraphy", "36%"],
    ["Computing", "commons-3", "46%"],
  ];
  const countGroup = (name) => programs.filter((p) => p[3] === name).length;
  const money = (n) => "¥" + n.toLocaleString("en-US", {maximumFractionDigits:2});
  const cover = document.createElement("section");
  cover.className = "study-cover";
  const panels = groups
    .map(([name, key, crop], i) => {
      const count = countGroup(name);
      return `<button type="button" class="study-panel" aria-label="Show ${count} ${name} ${count === 1 ? "program" : "programs"}" style="--crop:${crop};--order:${i}">
       ${frame(key, "", "(max-width:780px) 80vw, max(36vw,90vh)", true)}
       <span class="study-num" aria-hidden="true">${number5(i + 1)}</span>
       <span class="study-upright" aria-hidden="true">${name}</span>
       <span class="study-label" aria-hidden="true"><span>${name}</span><small>${count} ${count === 1 ? "program" : "programs"} ${icon("next")}</small></span>
    </button>`;
    })
    .join("");
  cover.innerHTML = `<div class="study-intro">${tag("Academics &nbsp; / &nbsp; 2027 entry")}
    <h1>Find a<br> <em>program</em></h1>
    <p>Explore ${programs.length} selected degrees for international students across five fields.</p>
    <div class="study-actions"><a href="#finder">All programs ${icon("down")}</a><a href="#compare">Compare costs ${icon("next")}</a></div>
    </div><div class="study-stack" role="group" aria-label="Explore by field">${panels}</div>`;
  $(".front").replaceWith(cover);
  const slides = all(".study-panel");
  const activate = (i) =>
    slides.forEach((b, k) => b.classList.toggle("unfolded", i === k));
  const setField = (field) => {
    $("#reset").click();
    $("#field").value = field;
    $("#field").dispatchEvent(new Event("input", { bubbles: true }));
    finder.scrollIntoView({ block: "start" });
    $("#field").focus({ preventScroll: true });
  };
  activate(0);
  slides.forEach((btn, i) => {
    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") activate(i);
    });
    btn.addEventListener("focus", () => activate(i));
    btn.onclick = () => setField(groups[i][0]);
    btn.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      slides[
        (i + slides.length + (e.key === "ArrowLeft" ? -1 : 1)) % slides.length
      ].focus();
    };
  });
  $("#field").addEventListener("input", () => {
    const i = groups.findIndex(([name]) => name === $("#field").value);
    activate(Math.max(i, 0));
  });
  $(".study-actions a").onclick = () => $("#reset").click();
  finder.insertAdjacentHTML(
    "afterbegin",
    `<div class="study-title"><h2>Program index</h2><a href="#compare">Compare costs ${icon("down")}</a></div>`,
  );
  const compare = document.createElement("section");
  compare.id = "compare";
  compare.setAttribute("aria-labelledby", "compare-title");
  const titles = programs.map(([name, cycle]) => name + " · " + levels[cycle]);
  const options = titles
    .map((t, i) => `<option value="${i}">${t}</option>`)
    .join("");
  const pick = (n) =>
    `<div class="degree-select"><label for="cost${n}">Program ${n}</label><select id="cost${n}">${options}</select></div>`;
  compare.innerHTML = `<div class="wrap">
    <div class="cost-title"><h2 id="compare-title">Compare <em>costs</em></h2>
     <div class="cost-mode" role="group" aria-label="Comparison period">
       <button aria-pressed="true">Full degree</button><button aria-pressed="false">Per year</button>
     </div>
    </div>
    <div class="degree-pair">${pick(1)}${pick(2)}</div>
    <div class="compare-options">
     <label for="living6">Monthly living expenses <small>Optional, in Chinese yuan</small></label>
     <div class="yuan6">¥<input id="living6" type="number" inputmode="decimal" min="0" max="10000000" step=".01" placeholder="Tuition only" aria-describedby="explain6"></div>
     <div id="explain6">Use the same monthly estimate for both programs, including housing, meals and transport.</div>
    </div>
    <div class="degree-bars"></div>
    <div id="decision6" aria-live="polite" aria-atomic="true"></div>
    <p>Estimates assume constant 2027 fees and 12 months of living costs per year. Annual figures for flat-rate programs are averages. Insurance, travel and scholarships are excluded.</p>
    ${link("Back to the program index", "#finder")}
   </div>`;
  finder.after(compare);
  const a = $("#cost1"), b = $("#cost2"), selectors = [a,b], mode = all(".cost-mode button"), living=$("#living6");
  a.value = "0";
  b.value = "1";
  let annual = false;
  function draw(){
    selectors.forEach((s,i)=>Array.from(s.options).forEach(o=>o.disabled=o.value===selectors[1-i].value));
    const valid=living.validity.valid;
    const extra=valid&&living.value!=="";
    living.setAttribute('aria-invalid',!valid);
    const records=selectors.map(s=>{
      const [name,level,language,field,years,fee,place,full]=programs[+s.value];
      const tuition=annual?(full?fee/years:fee):(full?fee:fee*years);
      const expenses=extra?Number(living.value)*12*(annual?1:years):0;
      return {id:s.value,name,level,language,years,place,tuition,expenses,total:tuition+expenses,full};
    });
    const max=Math.max(...records.map(r=>r.total));
    $(".degree-bars").innerHTML=records.map((r,i)=>`<div class="cost-row">
      <div class="cost-label"><div><h3>${r.name}</h3>
      <span>${[levels[r.level],r.language,r.years+' years',r.place].filter(Boolean).join(" &nbsp;·&nbsp; ")}</span></div>
      <strong>${money(r.total)}<small>${annual?(r.full?'Yearly average':'Per year'):'Full degree'}</small></strong></div>
      <div class="cost-track" aria-hidden="true"><div style="width:${100*r.total/max}%"><i style="width:${100*r.tuition/r.total}%"></i></div></div>
      <div class="amounts6"><span>Tuition &nbsp;${money(r.tuition)}</span>${extra?'<span>Living &nbsp;'+money(r.expenses)+'</span>':''}
      <a href="admissions.html?id=${r.id}&amp;from=compare#plan" aria-label="Plan my application for ${r.name}, ${levels[r.level]}" data-proceed="${r.id}">Plan for this degree ${icon('next')}</a></div>
    </div>`).join("");
    const [l,r]=records,delta=Math.abs(l.total-r.total);
    const differences=[];
    if(l.level!==r.level)differences.push('degree level');
    if(l.language!==r.language)differences.push('teaching language');
    if(l.years!==r.years)differences.push('duration');
    const note=differences.length?'The programs differ in '+new Intl.ListFormat('en').format(differences)+'.':'Both programs share the same degree level, teaching language and duration.';
    $('#decision6').innerHTML=valid?`<strong>${delta?money(delta)+' difference':'Same estimated cost'}</strong><span>${delta?(l.total<r.total?'The first':'The second')+' program costs less '+(annual?'per year':'over the full degree')+(extra?' including your living estimate.':' in tuition.'):''} ${note}</span>`:'<span>Enter a nonnegative amount up to ¥10,000,000 with at most two decimal places. Only tuition is shown.</span>';
    mode.forEach((btn,i)=>btn.setAttribute('aria-pressed',annual===(i===1)));
  }
  living.addEventListener('input',draw);
  compare.addEventListener('click',e=>{
    const a=e.target.closest('[data-proceed]');
    if(!a)return;
    if(!living.reportValidity()){e.preventDefault();return}
    try{sessionStorage.setItem('zju-cost-'+a.dataset.proceed,living.value)}catch{}
  });
  mode.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        annual = !!i;
        draw();
      }),
  );
  selectors.forEach((s) => (s.onchange = draw));
  const chooseFirst = (id) => {
    if (b.value === String(id)) b.value = a.value;
    a.value = String(id);
    draw();
  };
  draw();
  const results = $("#results");
  function decorate(animated) {
    const items = all("#results details");
    items.forEach((row, i) => {
      const id = Number(row.id.slice(6));
      const p = programs[id];
      const summary = row.querySelector("summary");
      const label = summary.querySelector("span");
      const meta = document.createElement("i");
      meta.textContent = p[3] + "   /   " + p[4] + " years";
      label.prepend(meta);
      const actions = document.createElement("div");
      actions.className = "compare-solo";
      actions.innerHTML = `<button type="button">Compare costs ${icon("next")}</button>`;
      actions.querySelector("button").onclick = () => {
        chooseFirst(id);
        compare.scrollIntoView({ block: "start" });
        b.focus({ preventScroll: true });
      };
      row.querySelector(".info").append(actions);
      if (animated && i < 8 && !reduced.matches)
        row.animate(
          [
            { opacity: 0.2, transform: "translateY(14px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 350,
            delay: i * 29,
            easing: "ease-out",
            fill: "backwards",
          },
        );
    });
  }
  decorate(false);
  new MutationObserver(() => decorate(true)).observe(results, {
    childList: true,
  });
  if (params.has("id") && $("#results details[open]")) {
    const target = $("#results details[open]");
    chooseFirst(Number(target.id.slice(6)));
    requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }));
  } else if (location.hash === "#compare" || location.hash === "#finder") {
    requestAnimationFrame(() =>
      $(location.hash).scrollIntoView({ behavior: "instant" }),
    );
  }
})();
