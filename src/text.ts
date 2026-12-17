import { CanvasTexture, LinearFilter } from "three";
export const phrases = {
  English: "I love you",
  Persian: "دوستت دارم",
  French: "Je t’aime",
  Italian: "Ti amo",
  Spanish: "Te amo",
  German: "Ich liebe dich",
  Portuguese: "Eu te amo",
  Dutch: "Ik hou van je",
  Swedish: "Jag älskar dig",
  Danish: "Jeg elsker dig",
  Finnish: "Rakastan sinua",
  Turkish: "Seni seviyorum",
  Arabic: "أحبك",
  Greek: "Σ’ αγαπώ",
  Polish: "Kocham cię",
  Romanian: "Te iubesc",
  Russian: "Я тебя люблю",
  Ukrainian: "Я тебе кохаю",
  Czech: "Miluji tě",
  Hungarian: "Szeretlek",
  Indonesian: "Aku cinta kamu",
  Swahili: "Nakupenda",
  Vietnamese: "Anh yêu em",
  Norwegian: "Jeg elsker deg",
};
export function atlas(words: string[], count: number) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const rects = words.map((word, i) => {
    const rtl = /[\u0590-\u08ff]/.test(word);
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.font = rtl
      ? "500 46px Vazirmatn, sans-serif"
      : "bold 45px Georgia, serif";
    const x = (i % 4) * 512 + 256,
      y = Math.floor(i / 4) * 80 + 40;
    const width = Math.min(490, ctx.measureText(word).width);
    ctx.fillText(word, x, y + 3, 490);
    return [
      (x - width / 2 - 5) / 2048,
      1 - (y + 38) / 512,
      (width + 10) / 2048,
      76 / 512,
    ];
  });
  const texture = new CanvasTexture(c);
  texture.magFilter = LinearFilter;
  const uv = new Float32Array(count * 4);
  for (let i = 0; i < count; i++)
    uv.set(rects[(Math.imul(i + 1, 2654435761) >>> 8) % words.length], 4 * i);
  return { texture, uv };
}