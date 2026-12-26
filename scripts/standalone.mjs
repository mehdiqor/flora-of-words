import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { rollup } from "rollup";
const read = (path) => readFile(join("dist", path), "utf8");
const [html, notice] = await Promise.all([
  read("index.html"),
  read("NOTICE.txt"),
]);
const script = /<script type="module"[^>]*src="([^"]+)"><\/script>/;
const style = /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/;
const entry = html.match(script)?.[1];
const stylesheet = html.match(style)?.[1];
if (!entry || !stylesheet) throw new Error("Missing Vite entry assets");

async function inlineModules(input) {
  const bundle = await rollup({
    input,
    onwarn(warning) {
      throw new Error(warning.message);
    },
  });
  try {
    const { output: [chunk] } = await bundle.generate({
      format: "es",
      inlineDynamicImports: true,
    });
    return chunk.code;
  } finally {
    await bundle.close();
  }
}

const [js, css] = await Promise.all([
  inlineModules(join("dist", entry)),
  read(stylesheet),
]);
const fonts = new Map(
  await Promise.all(
    [...css.matchAll(/url\(([^)]+)\)/g)].map(async ([, path]) => {
      const bytes = await readFile(join("dist/assets", path));
      return [
        path,
        "data:font/" +
          path.split(".").pop() +
          ";base64," +
          bytes.toString("base64"),
      ];
    }),
  ),
);
const inline = css.replace(
  /url\(([^)]+)\)/g,
  (_, path) => "url(" + fonts.get(path) + ")",
);
const result = html
  .replace(style, () => "<style>" + inline + "</style>")
  .replace(
    script,
    () =>
      '<script type="module">' +
      js.replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(
    "</body>",
    () =>
      '<template id="licenses">' +
      notice.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
      "</template></body>",
  );
await writeFile("dist/Flora.html", result.trimEnd());