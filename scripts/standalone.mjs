import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
const read = (path) => readFile(join("dist", path), "utf8");
const [html, notice] = await Promise.all([
  read("index.html"),
  read("NOTICE.txt"),
]);
const script = /<script type="module"[^>]*src="([^"]+)"><\/script>/;
const style = /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/;
const [js, css] = await Promise.all([
  read(html.match(script)[1]),
  read(html.match(style)[1]),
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