import { encode, videoConfig } from "./studio";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/vazirmatn/500.css";
import "./style.css";
import {
  createIcons,
  SlidersHorizontal,
  Download,
  Maximize,
  Minimize,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  Orbit,
  Minus,
  Plus,
  Scan,
  X,
  Link,
  Video,
  Mail,
  Flower2,
  Gift,
  ChevronRight,
} from "lucide";
import {
  native,
  linkBase,
  listenForGifts,
  readLink,
  saveFile,
} from "./platform";
import { species, garden, type Stem } from "./garden";
import { createScene } from "./render";
import { phrases } from "./phrases";
import { prepareLetter, revealCount } from "./letter";
import { fontStack } from "./text";
import "./fonts.css";
function get<T extends HTMLElement = HTMLElement>(s: string) {
  const el = document.querySelector<T>(s);
  if (!el) throw Error(s);
  return el;
}
const icons = {
  SlidersHorizontal,
  Download,
  Maximize,
  Minimize,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  Orbit,
  Minus,
  Plus,
  Scan,
  X,
  Link,
  Video,
  Mail,
  Flower2,
  Gift,
  ChevronRight,
};
function icon(id: string, name: string, label: string) {
  const b = get(id);
  b.innerHTML = '<i data-lucide="' + name + '"></i>';
  b.title = label;
  b.setAttribute("aria-label", label);
  createIcons({ icons });
}
function radial(n: number, path: string) {
  return Array.from(
    { length: n },
    (_, i) =>
      '<path transform="rotate(' + (360 * i) / n + ')" d="' + path + '"/>',
  ).join("");
}
get("#mark").innerHTML = radial(10, "M0 0C-17-20 8-27 4-9Q3-4 0 0Z");
const glyphs = [
  '<path d="M0 0C-7-3 3-7 4-2S-6 6-7-2Q-8-9 2-9Q12-8 9 2Q7 11-2 10Q-13 9-11-3L-7-6M-8 6Q2 7 7-5M-4-8Q3-14 8-7"/>',
  radial(6, "M0 0Q-5-5 0-12Q5-5 0 0Z"),
  radial(5, "M0 0Q-8-5-4-10Q-2-12 0-9Q2-12 4-10Q8-5 0 0M0 0V-5"),
  radial(8, "M0 0Q-8-10 0-11Q4-11 2-8M0 0L4-8"),
  radial(14, "M-1  -5Q-3 -8 0 -12Q3 -8 1 -5Z") + '<circle r="5"/>',
  '<path d="M0 12V1M-9-10Q-9 12 0 1Q9 12 9-10L4-5L0-11L-4-5Z"/>',
  radial(5, "M0 0Q-10-10 0-11Q10-10 0 0"),
  radial(9, "M0 0Q-4-6 0-12Q4-6 0 0"),
  radial(6, "M0-4Q-7-10 0-12Q7-10 0-4") + '<circle r="4"/>',
  '<path d="M0 12V-12M0 0Q-11-8-6-8L0 0L6-8Q11-8 0 0M0 6L-7-1M0 6L7-1"/>',
];
const nav = get("nav"),
  dialog = get<HTMLDialogElement>("dialog"),
  canvas = get<HTMLCanvasElement>("#flower"),
  dust = get<HTMLCanvasElement>("#dust");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.hash.slice(1));
const colors = [
  "#ff679f",
  "#ff8566",
  "#e5b3ff",
  "#81bfff",
  "#ffcf64",
  "#fff0e5",
];
const lang = get<HTMLSelectElement>("#lang"),
  phrase = get<HTMLInputElement>("#phrase"),
  density = get<HTMLSelectElement>("#count"),
  duration = get<HTMLInputElement>("#duration");
for (const key of Object.keys(phrases)) lang.add(new Option(key, key));
lang.value = params.get("lang") || "";
if (lang.selectedIndex < 0) lang.value = "";
const quality = params.get("density");
density.value =
  quality && ["5000", "12000", "22000"].includes(quality)
    ? quality
    : innerWidth < 700
      ? "12000"
      : "22000";
duration.value = params.get("speed") || "5";
let id = Math.max(0, species.indexOf(params.get("flower") || "")),
  color = colors.indexOf("#" + params.get("color"));
const defaultColor = (index: number) =>
  [0, 0, 0, 0, 4, 1, 2, 5, 4, 2][index] ?? 0;
const names = ["Rose", "Coral", "Lavender", "Sky", "Honey", "Pearl"];
function parseMix(value: string | null): Stem[] {
  const parts = value?.split(",") ?? [];
  if (
    parts.length < 2 ||
    parts.length > 5 ||
    parts.some((part) => !/^\d[0-5]$/.test(part))
  )
    return [];
  return parts.map((part) => ({ id: Number(part[0]), color: Number(part[1]) }));
}
let mix = parseMix(params.get("mix"));
let pageStart = id < 5 ? 0 : 5;
const builder = get<HTMLDialogElement>("#builder");
const gifts = get<HTMLDialogElement>("#gifts");
const card = get<HTMLDialogElement>("#card");
const adaptive = get<HTMLInputElement>("#adaptive");
let resolution = 1;

if (color < 0) color = defaultColor(id);
const chosenColors = new Map([[id, color]]);
get("#total").textContent = String(species.length).padStart(2, "0");
let x = 0.32,
  y = 0,
  zoom = 1,
  spin = false,
  paused = reduced,
  stage = 1,
  morph = 1,
  time = 0,
  direction = 1;
const scene = canvas.getContext("webgl2", { alpha: true, antialias: true })
  ? createScene(canvas)
  : null;
const cinematic = get<HTMLInputElement>("#cinematic");
const particles = get<HTMLInputElement>("#particles");
for (const toggle of [cinematic, particles]) {
  toggle.disabled = !scene;
  toggle.checked = !!scene && !reduced;
  toggle.onchange = () => {
    scene?.trail.clear();
    draw();
  };
}
let queued: number | undefined;
let flat: ReturnType<typeof garden> | undefined;
const writer = get<HTMLDialogElement>("#writer");
const draft = get<HTMLTextAreaElement>("#letter");
const reader = get("#reader");
const reveal = get("#reveal");
const submit = get<HTMLButtonElement>("#bloomLetter");
const removeLetter = get<HTMLButtonElement>("#removeLetter");
let letter = prepareLetter("");
let revealed = -1;
function updateLetter() {
  if (reader.hidden) return;
  const count = revealCount(letter.clusters.length, stage);
  if (count === revealed) return;
  revealed = count;
  reveal.textContent = letter.clusters.slice(0, count).join("");
  reveal.scrollTop = reveal.scrollHeight;
}
const words = () =>
  letter.pieces.length
    ? letter.pieces
    : phrase.value.trim()
      ? [phrase.value.trim()]
      : Object.entries(phrases)
          .filter(([k]) => !lang.value || lang.value === k)
          .map(([, v]) => v);
function stats() {
  get("h1").textContent = mix.length ? "Bouquet" : species[id];
  get("#colors").hidden = get("#petalLabel").hidden = !!mix.length;
  get(".counter").hidden = !!mix.length;
  get("#num").textContent = String(id + 1).padStart(2, "0");
  document.documentElement.style.setProperty(
    "--progress",
    (100 / species.length) * (id + 1) + "%",
  );
  get("#stats").innerHTML =
    (scene ? Number(density.value) : 5000).toLocaleString("en-US") +
    (letter.pieces.length
      ? " fragments <br>from your letter"
      : " phrases" +
        (words().length > 1 ? " <br>in " + words().length + " languages" : ""));
  Array.from(nav.querySelectorAll("button[data-species]")).forEach((el, i) => {
    el.toggleAttribute("hidden", i < pageStart || i >= pageStart + 5);
    el.setAttribute("aria-pressed", String(!mix.length && i === id));
  });
}
function build() {
  stats();
  if (scene) scene.build(id, +density.value, words(), mix);
  else flat = garden(id, 5000, mix);
}
function select(i: number) {
  if (morph < 1 && !paused) {
    queued = i;
    return;
  }
  scene?.trail.clear();
  queued = undefined;
  id = (i + species.length) % species.length;
  mix = [];
  pageStart = id < 5 ? 0 : 5;
  color = chosenColors.get(id) ?? defaultColor(id);
  morph = paused || reduced || !scene ? 1 : 0;
  stage = 1;
  direction = 1;
  build();
  paint(color);
  reset();
}
species.forEach((s, i) => {
  const b = document.createElement("button");
  b.innerHTML =
    '<svg viewBox="-13 -13 26 26" stroke="currentColor" fill="none" stroke-linejoin="round">' +
    glyphs[i] +
    "</svg>" +
    s;
  b.dataset.species = s;
  b.onclick = () => select(i);
  nav.append(b);
});
const more = document.createElement("button");
more.id = "more";
more.title = "More flowers";
more.innerHTML = '<i data-lucide="chevron-right"></i>';
more.onclick = () => {
  pageStart = pageStart ? 0 : 5;
  stats();
};
nav.append(more);
let pending: Stem[] = [];
function renderStems() {
  const rows = get("#stems");
  rows.replaceChildren();
  pending.forEach((item, i) => {
    const row = document.createElement("div");
    row.className = "row";
    const flower = document.createElement("select"),
      shade = document.createElement("select");
    flower.setAttribute("aria-label", "Flower " + (i + 1));
    shade.setAttribute("aria-label", "Color " + (i + 1));
    species.forEach((s) => flower.add(new Option(s)));
    names.forEach((s) => shade.add(new Option(s)));
    flower.selectedIndex = item.id;
    shade.selectedIndex = item.color;
    shade.style.color = colors[item.color];
    flower.onchange = () => {
      item.id = flower.selectedIndex;
      item.color = defaultColor(item.id);
      renderStems();
    };
    shade.onchange = () => {
      item.color = shade.selectedIndex;
      shade.style.color = colors[item.color];
    };
    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove flower " + (i + 1));
    remove.disabled = pending.length <= 2;
    remove.onclick = () => {
      pending.splice(i, 1);
      renderStems();
    };
    row.append(flower, shade, remove);
    rows.append(row);
  });
  get<HTMLButtonElement>("#addStem").disabled = pending.length >= 5;
}
get("#arrange").onclick = () => {
  pending = mix.length
    ? mix.map((s) => ({ ...s }))
    : [
        { id, color },
        { id: 1, color: 5 },
        { id: 9, color: 2 },
      ];
  renderStems();
  builder.showModal();
};
get("#addStem").onclick = () => {
  pending.push({ id: 4, color: 4 });
  renderStems();
};
get("#single").onclick = () => {
  builder.close();
  select(id);
};
get("#applyMix").onclick = () => {
  mix = pending;
  queued = undefined;
  builder.close();
  stage = direction = 1;
  morph = reduced || paused ? 1 : 0;
  build();
  reset();
};
document
  .querySelectorAll<HTMLButtonElement>("[data-close]")
  .forEach((b) => (b.onclick = () => b.closest("dialog")?.close()));
const palette = get("#colors");
function paint(i: number) {
  color = i;
  chosenColors.set(id, color);
  Array.from(palette.children).forEach((el, j) =>
    el.setAttribute("aria-pressed", String(i === j)),
  );
  draw();
}
colors.forEach((c, i) => {
  const b = document.createElement("button");
  b.style.background = c;
  b.title = names[i];
  b.onclick = () => paint(i);
  palette.append(b);
});
function backdrop() {
  const w = (dust.width = innerWidth * 2),
    h = (dust.height = innerHeight * 2),
    c = dust.getContext("2d");
  if (!c) return;
  const g = c.createRadialGradient(
    w / 2,
    h * 0.37,
    0,
    w / 2,
    h * 0.37,
    Math.max(w, h) * 0.6,
  );
  g.addColorStop(0, "#2a101f");
  g.addColorStop(0.49, "#130b15");
  g.addColorStop(1, "#08070c");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  let seed = 5;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < (w * h) / 6800; i++) {
    const a = rand() * w,
      b = rand() * h,
      r = rand() ** 5 * 2 + 0.48;
    c.fillStyle = "rgba(255,154,192," + (0.12 + rand() * 0.57) + ")";
    c.beginPath();
    c.arc(a, b, r, 0, Math.PI * 2);
    c.fill();
    if (i % 44 === 0) {
      const halo = c.createRadialGradient(a, b, 0, a, b, 16);
      halo.addColorStop(0, "#ff679f30");
      halo.addColorStop(1, "#ff679f00");
      c.fillStyle = halo;
      c.fillRect(a - 16, b - 16, 32, 32);
    }
  }
}
function draw() {
  updateLetter();
  if (scene)
    scene.draw(
      x,
      y,
      zoom,
      stage,
      morph,
      time,
      mix.length ? mix.map((s) => colors[s.color]) : [colors[color]],
      cinematic.checked,
    );
  else if (flat) {
    const c = canvas.getContext("2d");
    if (!c) return;
    const w = canvas.width,
      h = canvas.height,
      s = Math.min(w / 5.6, h / 8) * zoom;
    c.clearRect(0, 0, w, h);
    c.font = "500 " + s * 0.04 + "px " + fontStack;
    const lines = words();
    for (let i = 0; i < flat.pos.length / 3; i++) {
      const [a, b, z] = flat.pos.slice(i * 3, i * 3 + 3);
      c.fillStyle =
        flat.meta[4 * i] % 10 === 4
          ? "#994712"
          : flat.meta[4 * i] % 10 === 0
            ? colors[mix[Math.floor(flat.meta[4 * i] / 10)]?.color ?? color]
            : "#64c997";
      c.fillText(
        lines[i % lines.length],
        w / 2 +
          s *
            (a * Math.cos(y) + z * Math.sin(y) + (1 - stage) * 5 * Math.sin(i)),
        h / 2 - s * (b * Math.cos(x) - z * Math.sin(x)),
        0.18 * s,
      );
    }
  }
}
let slowFrames = 0,
  fastFrames = 0;
function tune(dt: number) {
  if (
    !adaptive.checked ||
    !scene ||
    capture ||
    dt <= 0 ||
    stage !== 1 ||
    morph !== 1
  )
    return;
  slowFrames = dt > 0.038 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
  fastFrames = dt < 0.021 ? fastFrames + 1 : 0;
  if (slowFrames >= 36 || fastFrames >= 200) {
    const target = Math.max(
      0.55,
      Math.min(1, resolution + (slowFrames >= 36 ? -0.15 : 0.1)),
    );
    fastFrames = slowFrames = 0;
    if (target !== resolution) {
      resolution = target;
      resize();
    }
  }
}
adaptive.onchange = () => {
  resolution = 1;
  slowFrames = fastFrames = 0;
  resize();
};
function resize() {
  if (capture) return;
  backdrop();
  if (scene)
    scene.resize(
      resolution *
        (+density.value === 5000 ? 1 : +density.value === 12000 ? 1.5 : 2),
    );
  else {
    canvas.width = dust.width;
    canvas.height = dust.height;
  }
  draw();
}
function pause(p: boolean) {
  paused = p;
  icon("#play", p ? "play" : "pause", p ? "Play" : "Pause");
}
function rotate(on: boolean) {
  spin = on;
  get("#spin").setAttribute("aria-pressed", String(on));
}
function magnify(z: number) {
  zoom = Math.min(12, Math.max(0.5, z));
  document.body.classList.toggle("closeup", zoom > 1.3);
  get("#scale").textContent = Math.round(zoom * 100) + "%";
  draw();
}
function reset() {
  x = 0.32;
  y = 0;
  magnify(1);
}
function replay(reverse = false) {
  dialog.close();
  queued = undefined;
  scene?.trail.clear();
  reader.hidden = !letter.pieces.length;
  stage = reverse ? 1 : 0;
  direction = reverse ? -1 : 1;
  morph = 1;
  pause(false);
}
function focus() {
  const on = document.body.classList.toggle("focus");
  icon(
    "#full",
    on ? "minimize" : "maximize",
    on ? "Exit focus" : "Focus mode (F)",
  );
}
get("#prev").onclick = () => select(id - 1);
get("#next").onclick = () => select(id + 1);
function countDraft() {
  get("#length").textContent = draft.value.length + " / 1200";
  submit.disabled = !draft.value.trim();
}
get("#compose").onclick = () => {
  draft.value = letter.clusters.join("");
  removeLetter.hidden = !letter.pieces.length;
  countDraft();
  writer.showModal();
  draft.focus();
};
draft.oninput = countDraft;
get("#cancelLetter").onclick = () => writer.close();
get("#hideLetter").onclick = () => {
  reader.hidden = true;
};
function applyLetter(text: string) {
  letter = prepareLetter(text);
  revealed = -1;
  reveal.textContent = "";
  const active = letter.pieces.length > 0;
  reader.hidden = !active;
  phrase.disabled = active;
  lang.disabled = active || !!phrase.value.trim();
  writer.close();
  stats();
  scene?.write(words());
  if (active && !reduced) replay();
  else {
    stage = 1;
    direction = 1;
    morph = 1;
  }
  draw();
}
submit.onclick = () => applyLetter(draft.value);
removeLetter.onclick = () => {
  draft.value = "";
  applyLetter("");
};
get("#edit").onclick = () => dialog.showModal();
get("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left)
    dialog.close();
};
get("#play").onclick = () => pause(!paused);
get("#again").onclick = () => replay();
get("#reverse").onclick = () => replay(true);
get("#spin").onclick = () => {
  rotate(!spin);
  if (spin) pause(false);
};
get("#full").onclick = focus;
get("#minus").onclick = () => magnify(zoom / 1.2);
get("#plus").onclick = () => magnify(zoom * 1.2);
get("#scale").onclick = get("#reset").onclick = reset;
duration.oninput = () => (get("output").textContent = duration.value + "s");
duration.oninput(new Event("input"));
lang.onchange = phrase.oninput = () => {
  lang.disabled = !!phrase.value.trim();
  stats();
  scene?.write(words());
  draw();
};
density.onchange = () => {
  morph = 1;
  build();
  resize();
};
let timeout = 0;
function notify(msg: string) {
  get("#status").textContent = msg;
  clearTimeout(timeout);
  timeout = window.setTimeout(() => (get("#status").textContent = ""), 2500);
}
function styleParams() {
  const hash = new URLSearchParams({
    flower: species[id],
    color: colors[color].slice(1),
    density: density.value,
    speed: duration.value,
    lang: lang.value,
  });
  if (mix.length)
    hash.set("mix", mix.map((s) => String(s.id) + s.color).join(","));
  return hash;
}
get("#share").onclick = async () => {
  const url =
    (native ? linkBase() : location.href.split("#")[0]) + "#" + styleParams();
  try {
    await navigator.clipboard.writeText(url);
    dialog.close();
    notify("Style link copied");
  } catch {
    prompt("Copy style link", url);
  }
};
const recipient = get<HTMLInputElement>("#recipient"),
  note = get<HTMLTextAreaElement>("#note");
const info = get("#linkInfo");
get("#gift").onclick = () => {
  info.textContent = linkBase().startsWith("floraofwords:")
    ? "Open with the Android app or paste into Open a gift link."
    : "";
  gifts.showModal();
};
get("#copyGift").onclick = async () => {
  if (!recipient.value.trim() || !note.value.trim()) {
    info.textContent = "Enter a name and a message.";
    return;
  }
  const hash = styleParams();
  hash.set("to", recipient.value.trim());
  hash.set("note", note.value.trim());
  const url = linkBase() + "#" + hash;
  try {
    await navigator.clipboard.writeText(url);
    info.textContent = "Gift link copied.";
  } catch {
    prompt("Copy gift link", url);
  }
};
function openGift(value: string) {
  try {
    const fields = readLink(value);
    location.hash = fields.toString();
    location.reload();
  } catch {
    info.textContent = "Check the gift link.";
  }
}
get("#openLink").onclick = () =>
  openGift(get<HTMLInputElement>("#pasteGift").value.trim());
function greeting() {
  const to = params.get("to")?.trim().slice(0, 60);
  const message = params.get("note")?.trim().slice(0, 360);
  if (!to || !message) return;
  get("#dedication").textContent = to;
  get("#inscription").textContent = message;
  card.showModal();
  get("#unwrap").onclick = () => {
    card.close();
    applyLetter(message);
  };
}
const format = get<HTMLSelectElement>("#format");
function outputCanvas(video: boolean) {
  const result = document.createElement("canvas");
  const scale = video
    ? Math.min(1, 1920 / Math.max(dust.width, dust.height))
    : 1;
  const [width, height] =
    format.value === "screen"
      ? [dust.width * scale, dust.height * scale]
      : format.value.split("x").map(Number);
  result.width = 2 * Math.round(width / 2);
  result.height = 2 * Math.round(height / 2);
  return result;
}
function frameOutput(out: HTMLCanvasElement) {
  if (format.value === "screen") {
    draw();
    return;
  }
  scene?.resize(1, out.width, out.height, true);
  if (!scene) {
    canvas.width = out.width;
    canvas.height = out.height;
  }
  scene?.trail.clear();
  draw();
}
async function download(blob: Blob, extension: string) {
  try {
    await saveFile(
      blob,
      "Flora-" +
        (mix.length ? "Bouquet" : species[id]) +
        "-" +
        Date.now() +
        "." +
        extension,
    );
  } catch {
    notify("Could not share file. Try a smaller size.");
  }
}
let capture: CanvasRenderingContext2D | null = null;
function composite(c: CanvasRenderingContext2D) {
  const scale = Math.max(
    c.canvas.width / dust.width,
    c.canvas.height / dust.height,
  );
  c.drawImage(
    dust,
    (c.canvas.width - dust.width * scale) / 2,
    (c.canvas.height - dust.height * scale) / 2,
    dust.width * scale,
    dust.height * scale,
  );
  c.drawImage(canvas, 0, 0, c.canvas.width, c.canvas.height);
}
const record = get<HTMLButtonElement>("#record");
record.disabled =
  typeof MediaRecorder === "undefined" ||
  typeof canvas.captureStream !== "function";
if (record.disabled) record.textContent = "Recording unavailable";
record.onclick = async () => {
  const output = outputCanvas(true);
  if (format.value !== "screen") {
    record.disabled = true;
    const config = await videoConfig(output).catch(() => undefined);
    if (config) {
      const seconds = Number(duration.value);
      const context = output.getContext("2d");
      if (!context) {
        record.disabled = false;
        return;
      }
      const start = time,
        heading = y,
        wasPaused = paused;
      try {
        replay();
        pause(true);
        capture = context;
        document.body.classList.add("recording");
        frameOutput(output);
        clearTimeout(timeout);
        const blob = await encode(output, config, seconds + 1, (t) => {
          time = start + t;
          if (spin) y = heading + t * 0.21;
          stage = Math.min(1, t / seconds);
          draw();
          composite(context);
          get("#status").textContent =
            "Rendering " + Math.ceil((100 * t) / (seconds + 1)) + "%";
        });
        get("#status").textContent = "";
        await download(blob, "webm");
      } catch {
        notify("Video export failed. Try a smaller size.");
      } finally {
        capture = null;
        record.disabled = false;
        stage = 1;
        document.body.classList.remove("recording");
        pause(wasPaused);
        resize();
      }
      return;
    }
    record.disabled = false;
  }
  const stream = output.captureStream(30);
  const stop = () => {
    capture = null;
    document.body.classList.remove("recording");
    resize();
    record.disabled = false;
    stream.getTracks().forEach((t) => t.stop());
    get("#status").textContent = "";
  };
  try {
    const recorder = new MediaRecorder(stream, {
      videoBitsPerSecond:
        output.width * output.height > 4000000 ? 30000000 : 9000000,
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onstop = () => {
      stop();
      if (chunks.length)
        download(
          new Blob(chunks, { type: recorder.mimeType }),
          recorder.mimeType.includes("mp4") ? "mp4" : "webm",
        );
      else notify("Recording failed");
    };
    recorder.onerror = () => {
      stop();
      notify("Recording failed");
    };
    capture = output.getContext("2d");
    if (!capture) throw Error();
    record.disabled = true;
    clearTimeout(timeout);
    get("#status").textContent = "Recording bloom…";
    replay();
    document.body.classList.add("recording");
    frameOutput(output);
    composite(capture);
    recorder.start();
    setTimeout(
      () => {
        if (recorder.state === "recording") recorder.stop();
      },
      1000 * (Number(duration.value) + 1),
    );
  } catch {
    stop();
    dialog.close();
    notify("Recording unavailable");
  }
};
get("#save").onclick = get("#studioSave").onclick = () => {
  if (capture) return;
  dialog.close();
  const out = outputCanvas(false);
  const c = out.getContext("2d");
  if (!c) {
    notify("Cannot create image at this size.");
    return;
  }
  try {
    frameOutput(out);
    composite(c);
    out.toBlob((blob) => {
      if (blob) void download(blob, "png");
      else notify("Try a smaller image size.");
    });
  } finally {
    resize();
  }
};
canvas.onwheel = (e) => {
  e.preventDefault();
  magnify(zoom * Math.exp(-e.deltaY * 0.0015));
};
const pointers = new Map<number, PointerEvent>();
const distance = () => {
  const [a, b] = Array.from(pointers.values());
  return a && b ? Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) : 0;
};
function stir(e: PointerEvent) {
  if (paused || !particles.checked || pointers.size > 1) return;
  scene?.trail.push(
    e.clientX - innerWidth / 2,
    innerHeight / 2 - e.clientY,
    time,
  );
}
canvas.onpointerdown = (e) => {
  stir(e);
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, e);
  rotate(false);
};
canvas.onpointermove = (e) => {
  const p = pointers.get(e.pointerId);
  if (!p || e.pointerType === "touch") stir(e);
  if (!p) return;
  const before = distance();
  pointers.set(e.pointerId, e);
  if (before) magnify((zoom * distance()) / before);
  else {
    y += (e.clientX - p.clientX) * 0.008;
    x = Math.max(-1.6, Math.min(1.6, x + (e.clientY - p.clientY) * 0.008));
    draw();
  }
};
canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId);
canvas.ondblclick = reset;
window.onkeydown = (e) => {
  if (capture || document.querySelector("dialog[open]")) return;
  if (e.key === "ArrowRight") select(id + 1);
  if (e.key === "ArrowLeft") select(id - 1);
  if (
    e.key === "f" ||
    (e.key === "Escape" && document.body.classList.contains("focus"))
  )
    focus();
  if (e.key === " " && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault();
    pause(!paused);
  }
};
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  notify("Waiting for graphics to recover");
});
canvas.addEventListener("webglcontextrestored", resize);
window.onresize = resize;
let last = 0;
function frame(now: number) {
  const dt = last ? Math.min(capture ? 1 : 0.1, (now - last) / 1000) : 0;
  last = now;
  if (!paused && !document.hidden) {
    tune(dt);
    time += dt;
    scene?.trail.advance(dt);
    if (spin) y += dt * 0.21;
    stage = Math.max(
      0,
      Math.min(1, stage + (direction * dt) / +duration.value),
    );
    morph = Math.min(1, morph + dt * 0.88);
    if (morph === 1 && queued !== undefined) select(queued);
    draw();
    if (capture) composite(capture);
  }
  requestAnimationFrame(frame);
}
document
  .querySelectorAll("button[title]")
  .forEach((b) => b.setAttribute("aria-label", b.getAttribute("title") || ""));
await Promise.all(
  ["Flora", "Vazirmatn"].map((f) =>
    document.fonts.load("500 38px " + f, Object.values(phrases).join("")),
  ),
);
build();
resize();
paint(color);
pause(paused);
rotate(false);
reset();
requestAnimationFrame(frame);
greeting();
window.addEventListener("hashchange", () => location.reload());
if (native)
  await listenForGifts((value) => {
    if (value.startsWith("floraofwords://gift/") && value.includes("#")) {
      const hash = value.slice(value.indexOf("#"));
      if (new URLSearchParams(hash.slice(1)).toString() !== params.toString()) {
        location.hash = hash;
      }
    }
  });