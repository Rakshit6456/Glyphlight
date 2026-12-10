"use client";

import { useEffect, useRef, useState } from "react";

const CREAM = [236, 230, 216];

/**
 * A looping video that can turn itself into pixels, live, from its own frames.
 * `invert` is for artwork on a light background, where the ink should become the glyphs.
 */
export default function AsciiVideo({ src, poster, ratio, label, invert = false, crisp = false }) {
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [mode, setMode] = useState("video");
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Play only while the piece is on screen, so the videos never all run at once.
  useEffect(() => {
    const video = videoRef.current;
    if (reduced) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    watcher.observe(frameRef.current);
    return () => watcher.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (mode !== "pixel") return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const probe = document.createElement("canvas");
    const p = probe.getContext("2d", { willReadFrequently: true });
    let raf = 0;
    let last = 0;
    let cancelled = false;

    function draw(now) {
      if (cancelled) return;
      raf = requestAnimationFrame(draw);
      if (now - last < 40 || video.readyState < 2) return;
      last = now;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(width * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      // Square cells, like the dot grid in Childhood Seasons.
      // `crisp` pieces carry thin text (the clock), so they get a finer grid and bright-stroke highlighting.
      const cols = crisp
        ? Math.max(100, Math.min(210, Math.round(width / 3.8)))
        : Math.max(56, Math.min(140, Math.round(width / 7)));
      const cell = width / cols;
      const rows = Math.max(1, Math.round(height / cell));
      let data;
      if (crisp) {
        const S = 3;
        if (probe.width !== cols * S || probe.height !== rows * S) {
          probe.width = cols * S;
          probe.height = rows * S;
        }
        p.drawImage(video, 0, 0, cols * S, rows * S);
        const big = p.getImageData(0, 0, cols * S, rows * S).data;
        data = new Uint8ClampedArray(cols * rows * 4);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            let ar = 0, ag = 0, ab = 0, best = -1, br = 0, bg = 0, bb = 0;
            for (let j = 0; j < S; j++) {
              for (let i = 0; i < S; i++) {
                const q = ((y * S + j) * cols * S + x * S + i) * 4;
                const r = big[q], g = big[q + 1], b = big[q + 2];
                ar += r; ag += g; ab += b;
                const l = r * 0.2126 + g * 0.7152 + b * 0.0722;
                if (l > best) { best = l; br = r; bg = g; bb = b; }
              }
            }
            const o = (y * cols + x) * 4;
            const n = S * S;
            const mr = ar / n, mg = ag / n, mb = ab / n;
            const avgL = mr * 0.2126 + mg * 0.7152 + mb * 0.0722;
            // A thin bright stroke (clock digits, stars) stands well above its cell's average: light it up.
            const pop = Math.min(1, Math.max(0, (best - avgL - 30) / 50));
            data[o] = mr + (255 - mr) * pop * 0.95;
            data[o + 1] = mg + (250 - mg) * pop * 0.95;
            data[o + 2] = mb + (240 - mb) * pop * 0.95;
            data[o + 3] = 255;
          }
        }
      } else {
        if (probe.width !== cols || probe.height !== rows) {
          probe.width = cols;
          probe.height = rows;
        }
        p.drawImage(video, 0, 0, cols, rows);
        data = p.getImageData(0, 0, cols, rows).data;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0e0d0c";
      ctx.fillRect(0, 0, width, height);

      const radius = cell * 0.42;
      const dim = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const k = (y * cols + x) * 4;
          let r = data[k];
          let g = data[k + 1];
          let b = data[k + 2];
          let lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          if (invert) {
            // Artwork on a light page: the ink becomes the lit dots.
            lum = Math.max(0, (1 - lum - 0.3) / 0.7); // paper tone stays unlit
            const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / (Math.max(r, g, b) || 1);
            if (sat < 0.35) [r, g, b] = CREAM;
          }
          const cx = x * cell + cell / 2;
          const cy = y * cell + cell / 2;
          if (lum < 0.07) {
            dim.push(cx, cy);
            continue;
          }
          // Lift the colour a little so dots glow on the dark ground.
          const lift = invert ? 0.35 + 0.65 * lum : 1.12;
          ctx.fillStyle = `rgb(${Math.min(255, r * lift) | 0},${Math.min(255, g * lift) | 0},${Math.min(255, b * lift) | 0})`;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, 6.2832);
          ctx.fill();
        }
      }
      // The unlit grid, drawn in one pass.
      ctx.fillStyle = "#211f1c";
      ctx.beginPath();
      for (let i = 0; i < dim.length; i += 2) {
        ctx.moveTo(dim[i] + radius * 0.35, dim[i + 1]);
        ctx.arc(dim[i], dim[i + 1], radius * 0.35, 0, 6.2832);
      }
      ctx.fill();
    }

    raf = requestAnimationFrame(draw);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [mode, invert, crisp]);

  return (
    <figure className="media">
      <div className="media-frame" ref={frameRef} style={{ aspectRatio: ratio }}>
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          controls={reduced}
          aria-label={label}
          style={{ opacity: mode === "video" ? 1 : 0 }}
        />
        {mode === "pixel" && <canvas ref={canvasRef} className="media-ascii" aria-hidden="true" />}
      </div>
      <div className="toggle" role="group" aria-label={`View ${label} as`}>
        <button type="button" aria-pressed={mode === "video"} onClick={() => setMode("video")}>
          Video
        </button>
        <button type="button" aria-pressed={mode === "pixel"} onClick={() => setMode("pixel")}>
          Pixels
        </button>
      </div>
    </figure>
  );
}
