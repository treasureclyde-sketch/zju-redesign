(() => {
  const sign = $("#signature"),
    skip = $("#skip"),
    hero = $("#hero"),
    body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let intro = false,
    timer,
    hide;
  const beneath = [$("header"), $("main"), $("footer")];
  function end(immediate = false) {
    clearTimeout(timer);
    clearTimeout(hide);
    intro = false;
    sign.classList.toggle("over", immediate);
    sign.inert = true;
    body.classList.remove("touring");
    beneath.forEach((node) => (node.inert = false));
    if (immediate) sign.hidden = true;
    else hide = setTimeout(() => (sign.hidden = true), 480);
    if (document.activeElement === skip || returnFocus)
      $("#discover-link").focus({ preventScroll: true });
    returnFocus = false;
    hero.dispatchEvent(new Event("introend"));
  }
  let returnFocus = false;
  function start(replay = false) {
    if (reduce.matches || (!replay && location.hash)) return end(true);
    intro = true;
    clearTimeout(hide);
    clearTimeout(timer);
    sign.classList.remove("over");
    sign.hidden = false;
    sign.inert = false;
    beneath.forEach((node) => (node.inert = true));
    body.classList.add("touring");
    hero.dispatchEvent(new Event("introstart"));
    if (replay) {
      returnFocus = true;
      skip.focus({ preventScroll: true });
    }
    sign.classList.remove("drawing");
    void sign.offsetWidth;
    sign.classList.add("drawing");
    timer = setTimeout(() => end(), 2260);
  }
  skip.onclick = () => {
    returnFocus = true;
    end(true);
  };
  $("#replay").onclick = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    start(true);
  };
  window.addEventListener("keydown", (e) => {
    if (intro && e.key === "Escape") skip.click();
  });
  window.addEventListener(
    "scroll",
    () => {
      if (intro && scrollY > 30) end(true);
    },
    { passive: true },
  );
  reduce.addEventListener("change", () => {
    if (intro && reduce.matches) end(true);
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && scrollY === 0) start();
  });
  start();
})();
