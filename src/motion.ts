const smooth = (t: number) => t * t * (3 - 2 * t);
export function shot(stage: number, cinematic: boolean) {
  const arc = cinematic ? Math.sin(Math.PI * stage) ** 2 : 0;
  return {
    pitch: arc * 0.22,
    yaw: arc * (stage - 0.85) * 1.45,
    zoom: 1 + arc * 0.45,
    aperture: arc,
    focus: 1.75 - 1.42 * smooth(stage),
  };
}

// Sample at a fixed cadence so high-frequency input doesn't shorten the trail.
export class Trail {
  readonly points = new Float32Array(8 * 3);
  private index = 0;
  private last = -1;
  push(x: number, y: number, time: number) {
    if (time - this.last >= 0.045) {
      this.index = (this.index + 3) % this.points.length;
      this.last = time;
    }
    this.points.set([x, y, 1], this.index);
  }
  advance(dt: number) {
    for (let i = 2; i < this.points.length; i += 3)
      this.points[i] = Math.max(0, this.points[i] - dt / 1.15);
  }
  clear() {
    this.points.fill(0);
  }
}