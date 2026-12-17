// Keep joined characters and emoji together, including in scripts without spaces.
export function prepareLetter(body: string) {
  const clusters =
    typeof Intl.Segmenter === "undefined"
      ? Array.from(body.trim())
      : Array.from(
          new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
            body.trim(),
          ),
          (part) => part.segment,
        );
  const lines: string[] = [];
  let part = "";
  for (const [i, c] of clusters.entries()) {
    part += c;
    if (
      (part.length >= 10 && /\s/u.test(c)) ||
      part.length >= 20 ||
      c === "\n" ||
      i === clusters.length - 1
    ) {
      if (part.trim()) lines.push(part.trim());
      part = "";
    }
  }
  // Very short lines can exceed the number of available atlas cells.
  const pieces: string[] = [];
  const stride = Math.ceil(lines.length / 120);
  for (let i = 0; i < lines.length; i += stride)
    pieces.push(lines.slice(i, i + stride).join(" "));
  return { clusters, pieces };
}
export function revealCount(length: number, stage: number) {
  return Math.round(length * Math.max(0, Math.min(1, (stage - 0.22) / 0.78)));
}