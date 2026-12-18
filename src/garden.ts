import { Vector3 as V } from "three";
export const species = [
  "Rose",
  "Lily",
  "Sakura",
  "Lycoris",
  "Sunflower",
  "Tulip",
  "Orchid",
  "Water Lily",
  "Daffodil",
  "Lavender",
];
const { sin, cos, PI, sqrt, pow } = Math,
  tau = 2 * PI;
type Surface = (u: number, v: number) => V;
type Patch = { at: Surface; kind: number; weight: number; ratio: number };
function flower(id: number) {
  const patches: Patch[] = [];
  const add = (at: Surface, kind = 0, weight = 1, ratio = 1) =>
    patches.push({ at, kind, weight, ratio });
  const sunflower = species[id] === "Sunflower";
  const stalk = (v: number) =>
    new V(
      0.13 * sin(5 * v) - 0.12 * (1 - v) + 0.125 * v,
      -3.56 + (sunflower ? 4.63 : 4.1) * v,
      0.16 * cos(4 * v),
    );
  add(
    (u, v) =>
      stalk(v).add(new V(0.048 * cos(tau * u), 0, 0.048 * sin(tau * u))),
    1,
    2,
    0.08,
  );
  for (const [base, a, length, w, rise] of [
    [0.28, 3.35, 1.75, 0.55, 0.74],
    [0.45, -0.22, 1.78, 0.65, 0.86],
    [0.17, 0.73, 1.18, 0.31, 0.52],
  ]) {
    add(
      (u, v) => {
        const s = 2 * u - 1,
          width = w * pow(sin(PI * v), 0.83) * (1 + 0.027 * sin(v * 95));
        return stalk(base).add(
          new V(
            v * length,
            rise * v +
              0.25 * sin(PI * v) +
              width * (0.58 * s + 0.28 * Math.abs(s)),
            width * s,
          ).applyAxisAngle(new V(0, 1, 0), a),
        );
      },
      2,
      length * w * 3,
      0.46,
    );
  }
  const polar = (a: number, r: number, h: number) =>
    new V(r * cos(a), h, r * sin(a))
      .applyAxisAngle(new V(1, 0, 0), sunflower ? 0.94 : 0.34)
      .add(new V(0, sunflower ? 1.03 : 0.5, 0));
  for (let i = 0; i < 6; i++)
    add(
      (u, v) =>
        polar(
          (i * tau) / 6 + (u - 0.5) * 0.8 * (1 - v),
          0.04 + 0.55 * v,
          0.29 * v - 0.04 * sin(PI * v),
        ),
      1,
      0.14,
      0.33,
    );
  if (id === 0) {
    for (let i = 0; i < 27; i++) {
      const k = (i + 1) / 27,
        a = i * 2.39996 - 1.22,
        r = 0.14 + 2.32 * pow(k, 1.23),
        h = 2.13 - 1.16 * k + 0.075 * sin(i * 8);
      add(
        (u, v) => {
          const s = u * 2 - 1,
            edge = pow(v, 4),
            wave = 0.055 * sin(7 * s + i) + 0.045 * sin(4 * s - i);
          const angle =
            a +
            s * (1.15 - 0.32 * k) * (0.65 + 0.35 * sqrt(v)) +
            0.44 * (1 - v) +
            0.24 * s * s;
          const radius =
            r *
              (0.08 + 0.92 * pow(v, 1.52 - k)) *
              (1 - 0.19 * s * s + 0.09 * s + 0.03 * sin(i + s * 4)) +
            0.19 * sin(PI * v) -
            0.13 * (1 - k) * edge;
          const y =
            h * sin(v * (1.5 + 0.67 * k)) +
            0.38 * v * k +
            (wave - 0.27 * s * s + 0.14 * s * sin(i)) * v -
            0.135 * k * edge * cos(3 * s + i);
          return polar(angle, radius, y);
        },
        0,
        0.35 + 3.1 * k * k,
        0.6 + k,
      );
    }
  } else if (sunflower) {
    // Offset two whorls so the shorter inner petals fill the outer gaps.
    for (let i = 0; i < 42; i++) {
      const layer = i % 2,
        angle = (tau * i) / 42 + 0.018 * sin(19 * i);
      add(
        (u, v) => {
          const t = 2 * u - 1;
          const wave = sin(PI * v);
          const width = 0.14 * pow(wave, 0.82) * (1.32 - 0.78 * v);
          const r = 0.68 + (1.6 - 0.33 * layer + 0.115 * sin(i * 7)) * v;
          return polar(
            angle + t * width + 0.055 * sin(i * 13) * v * v,
            r,
            0.12 +
              0.17 * layer +
              0.14 * wave +
              0.085 * t * t * wave +
              0.15 * cos(i * 4) * v * v +
              0.045 * sin(v * 10 + i),
          );
        },
        0,
        layer ? 0.61 : 0.82,
        0.31,
      );
    }
    add((u, v) => polar(u * tau, 0.94 * v, 0.52 - 0.17 * v * v), 4, 10, 3.2);
  } else if (species[id] === "Tulip") {
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6,
        k = i % 2;
      add(
        (u, v) => {
          const edge = 2 * u - 1;
          const radius = (1.34 + 0.16 * k) * sin(v * 2.15) + 0.15 * v ** 4;
          return polar(
            a + edge * 0.83 + 0.15 * v,
            radius * (1 - 0.18 * edge ** 2),
            v * (2.45 - 0.48 * edge ** 2 - 0.17 * k) +
              0.04 * sin(8 * edge + i) * v,
          );
        },
        0,
        6,
        1,
      );
    }
  } else if (species[id] === "Orchid") {
    const face = (a: number, r: number, h: number) =>
      new V(r * cos(a), h, r * sin(a))
        .applyAxisAngle(new V(1, 0, 0), 1.04)
        .add(new V(0, 0.5, 0));
    for (const [angle, length, width, depth] of [
      [-1.57, 2.4, 0.51, 0],
      [0.55, 2, 0.48, 0],
      [2.59, 2, 0.48, 0],
      [-0.35, 2.38, 0.79, 0.54],
      [3.49, 2.38, 0.79, 0.54],
      [1.57, 1.42, 0.74, 1.25],
    ]) {
      add(
        (u, v) => {
          const s = u * 2 - 1;
          const lip = depth > 1;
          return face(
            angle + s * width * pow(sin(PI * v), 0.55),
            length * v,
            depth * sqrt(v) +
              0.23 * sin(PI * v) +
              0.25 * s * s * v +
              (lip ? 0.15 * sin(s * 11) * v : 0),
          );
        },
        depth > 1 ? 3 : 0,
        5,
        1,
      );
    }
    add((u, v) => face(tau * u, 0.38 * sin(PI * v), 1.18 * v), 3, 1, 0.9);
  } else if (species[id] === "Water Lily") {
    for (let i = 0; i < 30; i++) {
      const k = Math.floor(i / 10);
      add(
        (u, v) =>
          polar(
            (i * tau) / 10 +
              0.31 * k +
              (u - 0.5) * 0.81 * pow(sin(PI * v), 0.7),
            v * (2.55 - 0.61 * k),
            v * (0.65 + 0.74 * k) + 0.42 * v ** 4 + 0.44 * (u - 0.5) ** 2,
          ),
        0,
        1.25,
        0.48,
      );
    }
    add((u, v) => polar(tau * u, 0.54 * v, 1.55 - 0.5 * v * v), 3, 3, 3);
  } else if (species[id] === "Daffodil") {
    for (let i = 0; i < 6; i++) {
      add(
        (u, v) =>
          polar(
            (i * tau) / 6 + (u - 0.5) * 1.25 * pow(sin(PI * v), 0.62),
            2.52 * v,
            0.5 * sin(2.7 * v) + 0.27 * v + 0.32 * (2 * u - 1) ** 2 * v,
          ),
        0,
        4,
        0.86,
      );
    }
    add(
      (u, v) =>
        polar(
          tau * u,
          0.48 + 0.34 * v ** 4 + 0.047 * sin(12 * tau * u) * v,
          1.82 * v + 0.1 * v * sin(9 * tau * u),
        ),
      3,
      12,
      2,
    );
  } else if (species[id] === "Lavender") {
    for (let branch = -2; branch <= 2; branch++) {
      const center = (v: number) =>
        new V(
          branch * 0.81 * v,
          0.5 + v * (2.65 - 0.19 * branch ** 2),
          0.2 * sin(branch) * v,
        );
      add(
        (u, v) =>
          center(v).add(new V(0.028 * cos(tau * u), 0, 0.028 * sin(tau * u))),
        1,
        0.45,
        0.04,
      );
      for (let i = 0; i < 24; i++) {
        const a = i * 2.4,
          t = 0.19 + (0.78 * i) / 24;
        add(
          (u, v) => {
            const r = 0.18 * sin(v * PI) * (1 - 0.4 * t);
            return center(t).add(
              new V(
                0.28 * v + r * cos(tau * u),
                v * 0.34,
                r * sin(tau * u),
              ).applyAxisAngle(new V(0, 1, 0), a),
            );
          },
          0,
          0.35,
          1.7,
        );
      }
    }
  } else {
    const lily = id === 1,
      cherry = id === 2,
      n = lily ? 6 : cherry ? 5 : 12;
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n;
      add(
        (u, v) => {
          const s = 2 * u - 1,
            width = cherry ? 0.625 : lily ? 0.51 : 0.16;
          const angle =
            a +
            s * width * pow(sin(PI * v * (cherry ? 0.86 : 1)), 0.6) +
            (!lily && !cherry
              ? 0.56 * sin(6 * v) + 0.12 * sin(15 * v)
              : 0.08 * v);
          const r =
            (2.44 + 0.13 * cos(i * 7)) *
            v *
            (1 -
              (cherry
                ? 0.12 * s * s + 0.084 * Math.exp(-42 * s * s)
                : 0.06 * s * s));
          const y = cherry
            ? 0.82 * v + 0.28 * s * s * v + 0.08 * sin(i) * v
            : 1.55 * sin(v * 2.9) +
              0.32 * s * s * v +
              0.24 * cos(i * 7) * v +
              0.12 * v * sin(16 * v + i);
          return polar(angle, r, y);
        },
        0,
        36 / n,
        cherry ? 1 : lily ? 0.62 : 0.28,
      );
    }
    for (let i = 0; i < (lily ? 7 : cherry ? 32 : 25); i++) {
      const a = i * 2.4,
        r = (lily ? 0.63 : cherry ? 0.79 : 1.99) * (0.74 + 0.26 * sin(i * 7)),
        height = (cherry ? 0.86 : lily ? 2.15 : 1.55) + 0.25 * sin(i);
      add(
        (u, v) =>
          polar(
            a + 0.15 * (u - 0.5) + 0.28 * v,
            0.06 + r * v * v,
            height * v + (id === 3 ? 0.38 * sin(v * PI) : 0),
          ),
        id === 3 ? 0 : 3,
        0.2,
        0.05,
      );
      add(
        (u, v) =>
          polar(
            a + ((u - 0.5) * 0.18) / r,
            r + 0.053 * sin(tau * u),
            height + (v - 0.5) * 0.16,
          ),
        3,
        0.075,
        0.65,
      );
    }
  }
  return patches;
}

export type Stem = { id: number; color: number };
export function garden(id: number, count: number, bouquet: Stem[] = []) {
  const stems = bouquet.length ? bouquet : [{ id, color: 0 }];
  const patches = stems.flatMap((stem, slot) => {
    const source = flower(stem.id);
    const total = source.reduce((sum, p) => sum + p.weight, 0);
    const scale = stems.length <= 3 ? 0.51 : 0.41;
    const theta = (slot * tau) / stems.length;
    const dx =
      stems.length === 2 ? (slot === 0 ? -1.12 : 1.12) : 1.47 * sin(theta);
    const dy = 0.46 + 0.97 * cos(theta);
    return source.map((patch) => {
      const at: Surface = (u, v) => {
        const point = patch.at(u, v);
        if (stems.length === 1) return point;
        const t = Math.max(0, Math.min(1, (point.y + 3.56) / 4));
        const lift = (1 - scale) * 3.56;
        point.multiplyScalar(scale);
        point.x += dx * (1.3 * t - 0.3);
        point.y += dy * t - lift * (1 - t);
        point.z += 0.52 * sin(theta + 0.4) * t;
        return point;
      };
      return {
        ...patch,
        at,
        weight: patch.weight / total,
        slot,
        sunflower: species[stem.id] === "Sunflower",
        small: species[stem.id] === "Lavender",
      };
    });
  });
  const pos: number[] = [],
    dir: number[] = [],
    normal: number[] = [],
    meta: number[] = [],
    skin: number[] = [],
    shade: number[] = [],
    indices: number[] = [],
    rims: number[] = [];
  const total = patches.reduce((s, p) => s + p.weight, 0);
  let acc = 0,
    seed = 12;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const { at, kind, weight, ratio, slot, sunflower, small } of patches) {
    acc += weight;
    const num = Math.round((count * acc) / total) - pos.length / 3,
      rows = Math.max(1, Math.round(sqrt((num * 4) / ratio)));
    const light = (u: number, v: number) =>
      kind === 0 && sunflower
        ? 0.62 + 0.44 * v + 0.15 * Math.abs(2 * u - 1) ** 3
        : kind === 4
          ? 0.33 + 0.58 * v ** 3
          : kind === 0
            ? 0.37 + 0.57 * v * v + 0.23 * Math.abs(2 * u - 1) ** 5
            : kind === 2
              ? 0.55 + 0.4 * Math.abs(2 * u - 1) + 0.26 * v
              : 0.86;
    // Distribute rows by integrated strip area and keep neighbouring baselines aligned.
    const lengths: number[] = [],
      areas = [0];
    for (let j = 0; j < rows; j++) {
      const v = (j + 0.5) / rows;
      let len = 0,
        area = 0;
      for (let x = 0; x < 8; x++) {
        const d = at((x + 1) / 8, v).sub(at(x / 8, v));
        len += d.length();
        area += d
          .cross(at(x / 8, (j + 1) / rows).sub(at(x / 8, j / rows)))
          .length();
      }
      lengths.push(len);
      areas.push(areas[j] + area);
    }
    const quota = (j: number) =>
      Math.round(num * ((0.72 * areas[j]) / areas[rows] + (0.28 * j) / rows));
    for (let j = 0; j < rows; j++) {
      const cols = quota(j + 1) - quota(j);
      for (let x = 0; x < cols; x++) {
        // Equal-area seed spacing on the domed disk, using the golden angle.
        const seedIndex = quota(j) + x;
        const u =
            kind === 4
              ? (seedIndex * 0.38196601125) % 1
              : (x + 0.5 + 0.18 * sin(j * 4)) / cols,
          v = kind === 4 ? sqrt((seedIndex + 0.5) / num) : (j + 0.5) / rows,
          p = at(u, v);
        const d = at(u + 0.0001, v)
            .sub(p)
            .normalize(),
          n = d
            .clone()
            .cross(at(u, v + 0.0001).sub(p))
            .normalize();
        pos.push(...p.toArray());
        dir.push(...d.toArray());
        normal.push(...n.toArray());
        meta.push(
          kind + slot * 10,
          light(u, v) * (0.68 + 0.46 * random()),
          kind === 4
            ? 2.45 / sqrt(num)
            : Math.min(0.24, Math.max(0.038, lengths[j] / cols)),
          random(),
        );
      }
    }
    const start = skin.length / 3,
      m = small
        ? 10
        : stems.length > 1
          ? 16
          : kind === 4
            ? 72
            : kind === 0 && !sunflower
              ? 48
              : 20;
    for (let j = 0; j <= m; j++)
      for (let x = 0; x <= m; x++) {
        const p = at(x / m, j / m),
          i = start + j * (m + 1) + x;
        skin.push(...p.toArray());
        shade.push(kind + slot * 10, light(x / m, j / m));
        if (j * x)
          indices.push(i, i - 1, i - m - 1, i - 1, i - m - 2, i - m - 1);
        if (
          kind !== 1 &&
          kind !== 4 &&
          ((j === m && x) || (j && (x === 0 || x === m)))
        ) {
          rims.push(
            ...p.toArray(),
            ...at(
              (x - Number(j === m && x > 0)) / m,
              (j - Number(j !== m || x === 0)) / m,
            ).toArray(),
          );
        }
      }
  }
  return { pos, dir, normal, meta, skin, shade, indices, rims };
}