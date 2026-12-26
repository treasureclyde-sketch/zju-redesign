const heroNode = $("#hero"),
  map = $("#map"),
  signature = $("#signature");
const destination = [(120.15 - 31) * 30, (77 - 30.27) * 39];
const places = [
  ["Lake Baikal", 108, 54, -32],
  ["Irkutsk", 104.3, 52.28],
  ["Almaty", 76.93, 43.24],
  ["Ulaanbaatar", 106.9, 47.9],
  ["Tashkent", 69.24, 41.3],
  ["Delhi", 77.2, 28.61],
  ["Lhasa", 91.13, 29.65],
  ["Kathmandu", 85.31, 27.7],
  ["Chengdu", 104.1, 30.67],
  ["Beijing", 116.4, 39.9],
  ["Seoul", 126.98, 37.55],
  ["Kyoto", 135.77, 35.01],
  ["Tokyo", 139.7, 35.68],
  ["Manila", 120.98, 14.59],
  ["Guangzhou", 113.26, 23.13],
  ["Hong Kong", 114.17, 22.32],
  ["Hanoi", 105.85, 21.02],
  ["Bangkok", 100.5, 13.7],
  ["Mumbai", 72.88, 19.1],
  ["Kolkata", 88.36, 22.57],
  ["Karachi", 67, 24.86],
  ["Bukhara", 64.43, 39.77],
  ["Tehran", 51.38, 35.7],
  ["Baghdad", 44.36, 33.31],
  ["Kathay", 100, 39],
  ["Tainan", 120.2, 23],
  ["Vladivostok", 131.9, 43.1],
  ["Harbin", 126.6, 45.8],
  ["Nanjing", 118.8, 32.05],
  ["Wuhan", 114.3, 30.59],
  ["Kabul", 69.2, 34.55],
  ["Bishkek", 74.6, 42.88],
  ["Taipei", 121.56, 25.03],
  ["Yangon", 96.2, 16.86],
];
const regions = [
  ["HIMALAYA", 84, 31, -15],
  ["GOBI DESERT", 103, 44, -8],
  ["SIBERIA", 95, 58, -5],
  ["TIBETAN PLATEAU", 89, 33.5, -7],
  ["TAKLAMAKAN", 84, 36.05, 0],
  ["CHINA", 106, 37, 0],
  ["JAPAN", 138, 38, -30],
  ["INDIA", 78, 23, 10],
  ["MONGOLIA", 100, 49, -7],
  ["TIAN SHAN", 84, 43, -12],
  ["PACIFIC OCEAN", 142, 22, -18],
  ["BAY OF BENGAL", 89, 13, 1],
  ["EAST CHINA SEA", 129, 28, -13],
  ["SOUTH CHINA SEA", 114, 14, -9],
  ["ARABIAN SEA", 62, 14, -20],
  ["ALTAI", 91, 49, 26],
  ["CASPIAN SEA", 52, 43, -80],
  ["PERSIA", 56, 31, 8],
  ["KAZAKH STEPPE", 67, 50, -7],
];
const X = (a) => (a - 31) * 30,
  Y = (b) => (77 - b) * 39;
$("#names").innerHTML =
  regions
    .map(
      ([name, a, b, r]) =>
        `<text class="region ${name.includes("SEA") || name.includes("OCEAN") ? "water" : ""}" text-anchor="middle" transform="translate(${X(a)} ${Y(b)}) rotate(${r})">${name}</text>`,
    )
    .join("") +
  places
    .filter(
      ([n]) =>
        ![
          "Kathay",
          "Nanjing",
          "Wuhan",
          "Bukhara",
          "Tashkent",
          "Bishkek",
          "Hong Kong",
          "Taipei",
        ].includes(n),
    )
    .map(
      ([name, a, b, r]) =>
        `<g class="village" transform="translate(${X(a)} ${Y(b)}) rotate(${r || 0})">${r ? "" : '<circle r="3"/>'}<text x="10" y="6">${name}</text></g>`,
    )
    .join("");
$("#ports").innerHTML =
  `<g class="waypoint reached" transform="translate(${destination.join(" ")})"><circle r="10"/><circle r="4"/><circle class="echo" r="14"/><text y="70" x="30" text-anchor="end">Hangzhou</text></g>`;
let anim,
  active = false,
  previous,
  interval = 0;
const clamp = (v) => Math.max(0, Math.min(1, v)),
  ease = (v) => v * v * (3 - 2 * v);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const chart = $("#chart"),
  world = $("#world"),
  label = $("#caption"),
  china = $("#arrival"),
  rose = $(".rose"),
  lake = $("#westlake"),
  photoLake = $("#westlake img"),
  captionLake = $(".lake-caption");
const continents = [
  ["NORTH", -108, 51],
  ["AMERICA", -106, 46],
  ["SOUTH", -59, -9],
  ["AMERICA", -59, -14],
  ["EUROPE", 26, 53],
  ["ASIA", 86, 51],
  ["AFRICA", 18, 11],
  ["AUSTRALIA", 134, -26],
  ["Pacific Ocean", -141, -4, 1],
  ["Atlantic Ocean", -35, 20, 1],
  ["Indian Ocean", 77, -19, 1],
  ["Pacific Ocean", 153, 15, 1],
];
$("#continents").innerHTML = continents
  .map(
    ([name, lon, lat, sea]) =>
      `<text x="${(lon + 180) * 12}" y="${(90 - lat) * 15.6}" class="${sea ? "ocean" : "land"}">${name}</text>`,
  )
  .join("");
const mix = (a, b, f) => a + (b - a) * f;
const tween = (t, a, b) => ease(clamp((t - a) / (b - a)));
const lengthInSeconds = 12.3;
const lakeReady = photoLake.decode().then(
  () => true,
  () => false,
);
let lakeAvailable;
lakeReady.then((ok) => (lakeAvailable = ok));
let imageDelay = 0;
const matrix = (s, x, y) => `matrix(${s},0,0,${s},${x},${y})`;
// Short brand reveal, followed by a continuous, north-up approach to the lake.
function draw(seconds) {
  const t = Math.max(0, (seconds - 1.62) * 1.3);
  const shade = tween(seconds, 1.58, 2.28);
  signature.style.opacity = 1 - shade;
  signature.style.visibility = shade === 1 ? "hidden" : "visible";
  $("#atlas").classList.toggle("logo-visible", seconds < 1.9);
  const w = heroNode.clientWidth,
    h = heroNode.clientHeight,
    portrait = w / h < 0.96;
  const flight = tween(t, 0.32, 4.35),
    pan = tween(t, 3.55, 7.8);
  // Both map sheets use one geographic coordinate system. Interpolating the
  // screen translation together with scale keeps the first zoom on a straight path.
  const z0 = (w / 10800) * (portrait ? 1.065 : 1.012),
    z1 = Math.max(0.36, w / 2390, h / 1860);
  const z2 = Math.max(0.5, w / 1690, h / 1350);
  const initialLat = Math.max(0, Math.min(11, 87 - h / (78 * z0)));
  const chinaX = X(portrait ? 103 : 100),
    chinaY = Y(36.8);
  const k = Math.pow(z1 / z0, flight) * z0,
    f = (k - z0) / (z1 - z0);
  const zoom = k + (z2 - z1) * pan;
  const anchorX = mix(
    chinaX,
    destination[0] - ((portrait ? 0.054 : 0.145) * w) / z2,
    pan,
  );
  const anchorY = mix(
    chinaY,
    destination[1] - ((portrait ? -0.08 : -0.035) * h) / z2,
    pan,
  );
  const startY = portrait ? h * 0.45 : h * 0.5;
  const x = mix(w * 0.5 - X(0) * z0, w * 0.5 - anchorX * zoom, f);
  const y = mix(startY - Y(initialLat) * z0, h * 0.5 - anchorY * zoom, f);
  const blend = tween(t, 2.85, 3.94);
  world.style.visibility = blend >= 1 ? "hidden" : "visible";
  if (blend < 1) {
    world.style.transform = matrix(zoom / 0.4, x - 6330 * zoom, y - 507 * zoom);
    $("#continents").style.opacity = 1 - tween(t, 1.85, 2.9);
  }
  map.style.opacity = blend;
  if (blend > 0) {
    map.style.transform = matrix(zoom, x, y);
    $("#ports").style.opacity = tween(t, 4.45, 5.3);
  }
  label.style.opacity = 1 - tween(t, 2.5, 3.12);
  china.style.opacity = tween(t, 3.21, 3.92) * (1 - tween(t, 7.2, 7.93));
  chart.classList.toggle("frontispiece", t < 2.65);
  rose.style.opacity = portrait
    ? 0.9 * (1 - tween(t, 1.32, 2.04) + tween(t, 3.5, 4.1))
    : 0.9;
  const reveal = tween(t, 7.53, 9.04);
  chart.style.visibility = reveal === 1 ? "hidden" : "visible";
  lake.classList.toggle("visible", reveal > 0.45);
  lake.style.opacity = tween(t, 7.53, 7.94);
  if (reveal > 0 && reveal < 1) {
    const cx = x + destination[0] * zoom,
      cy = y + destination[1] * zoom;
    const r = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    const mask = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${r * Math.max(0, reveal * 1.55 - 0.55)}px, transparent ${r * (0.07 + reveal * 1.55)}px)`;
    lake.style.maskImage = mask;
    lake.style.webkitMaskImage = mask;
  } else {
    lake.style.maskImage = "none";
    lake.style.webkitMaskImage = "none";
  }
  if (reveal > 0) {
    const progress = clamp((t - 7.53) / (13.88 - 7.53));
    photoLake.style.transform =
      "scale(" + (1 + 0.08 * (1 - (1 - progress) ** 2)) + ")";
    const copy = tween(t, 8.47, 9.37);
    captionLake.style.opacity = copy * (1 - tween(seconds, 11.83, 12.3));
    captionLake.style.transform = "translateY(" + (1 - copy) * 16 + "px)";
  }
}

const preview = new Image();
preview.src = "assets/world-1320.webp";
const ready = Promise.race([
  Promise.any([preview.decode(), $("#world img").decode()]).catch(() => false),
  new Promise((r) => setTimeout(() => r(false), 6000)),
]);
let primed = false;
function run(time) {
  if (!active || document.hidden) return;
  const delta = previous == null ? 0 : Math.max(0, time - previous);
  // Hold on the arrival marker briefly if the lake is still loading.
  if (!primed && interval >= 1550) {
    previous = time;
    anim = requestAnimationFrame(run);
    return;
  }
  if (interval >= 7390 && !lakeAvailable) {
    if (lakeAvailable === false || imageDelay > 2500) {
      finish();
      return;
    }
    imageDelay += delta;
  } else interval += Math.min(112, delta);
  previous = time;
  draw(interval / 1000);
  if (interval >= lengthInSeconds * 1000) finish();
  else anim = requestAnimationFrame(run);
}
function finish() {
  active = false;
  signature.hidden = true;
  $("#atlas").inert = true;
  $("#atlas").classList.toggle("direct", !primed || reduced.matches);
  cancelAnimationFrame(anim);
  document.body.classList.remove("touring");
  $("#atlas").setAttribute("aria-hidden", "true");
  heroNode.dispatchEvent(new Event("introend"));
}
function start() {
  cancelAnimationFrame(anim);
  if (reduced.matches) {
    finish();
    return;
  }
  active = true;
  signature.hidden = false;
  $("#atlas").classList.remove("direct");
  $("#atlas").inert = false;
  interval = 0;
  imageDelay = 0;
  previous = null;
  document.body.classList.add("touring");
  $("#atlas").removeAttribute("aria-hidden");

  draw(0);
  anim = requestAnimationFrame(run);
  if (primed) return;
  ready.then((result) => {
    if (!active) return;
    if (result === false) {
      finish();
      return;
    }
    primed = true;
    $("#atlas").classList.add("ready");
  });
}
$("#replay").onclick = () => {
  start();
  if (active) $("#skip").focus({ preventScroll: true });
};
$("#skip").onclick = () => {
  finish();
  $("#discover-link").focus({ preventScroll: true });
};
document.addEventListener("keydown", (e) => {
  if (active && e.key === "Escape") $("#skip").click();
});
document.addEventListener("visibilitychange", () => {
  if (active) {
    cancelAnimationFrame(anim);
    previous = null;
    if (!document.hidden) anim = requestAnimationFrame(run);
  }
});
addEventListener("pageshow", (e) => {
  if (e.persisted && scrollY < 64) start();
});
addEventListener(
  "scroll",
  () => {
    if (active && scrollY > 60) finish();
  },
  { passive: true },
);
reduced.addEventListener("change", () => {
  if (reduced.matches && active) finish();
});
if (location.hash) finish();
else start();
