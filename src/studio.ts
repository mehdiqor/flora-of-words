import { Muxer, ArrayBufferTarget } from "webm-muxer";

const fps = 24;
export async function videoConfig(canvas: HTMLCanvasElement) {
  if (typeof VideoEncoder === "undefined") return;
  const { width, height } = canvas;
  const config: VideoEncoderConfig = {
    codec: "vp8",
    width,
    height,
    framerate: fps,
    bitrate: width * height > 4000000 ? 30000000 : 10000000,
    latencyMode: "realtime",
  };
  if ((await VideoEncoder.isConfigSupported(config)).supported) return config;
}

// Encode an explicit timeline so slower GPUs can take longer without losing frames.
export async function encode(
  canvas: HTMLCanvasElement,
  config: VideoEncoderConfig,
  seconds: number,
  render: (time: number) => void,
) {
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: "V_VP8",
      width: canvas.width,
      height: canvas.height,
      frameRate: fps,
    },
  });
  let failure: Error | undefined;
  const encoder = new VideoEncoder({
    output: (chunk, metadata) => muxer.addVideoChunk(chunk, metadata),
    error: (e) => {
      failure = e;
    },
  });
  try {
    encoder.configure(config);
    for (let i = 0; i < seconds * fps; i++) {
      if (failure) throw failure;
      render(i / fps);
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round((i * 1e6) / fps),
        duration: Math.round(1e6 / fps),
      });
      try {
        encoder.encode(frame, { keyFrame: i % 48 === 0 });
      } finally {
        frame.close();
      }
      if (encoder.encodeQueueSize >= 3) await encoder.flush();
      if (i % 3 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
    }
    await encoder.flush();
    muxer.finalize();
    return new Blob([target.buffer], { type: "video/webm" });
  } finally {
    if (encoder.state !== "closed") encoder.close();
  }
}