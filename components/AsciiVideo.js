"use client";

import { useEffect, useRef, useState } from "react";

// Dark to dense, with a few more steps than the hero so faces and edges survive.
const RAMP = " .:-~=+*xX#%@";
const CREAM = [236, 230, 216];

/**
 * A looping video that can turn itself into ASCII, live, from its own frames.
 * `invert` is for artwork on a light background, where the ink should become the glyphs.
 */
export default function AsciiVideo({ src, poster, ratio, label, invert = false }) {
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [mode, setMode] = useState("video");
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Play only while the piece is on screen, so six videos never run at once.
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
    if (mode !== "ascii") return;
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
      const cols = Math.max(48, Math.min(150, Math.round(width / 6.5)));
      const rows = Math.round(cols * (height / width) * 0.55);
      if (probe.width !== cols || probe.height !== rows) {
        probe.width = cols;
        probe.height = rows;
      }
      p.drawImage(video, 0, 0, cols, rows);
      const data = p.getImageData(0, 0, cols, rows).data;

      const cw = width / cols;
      const ch = height / rows;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0e0d0c";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `600 ${ch * 1.02}px ui-monospace, "JetBrains Mono", Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Stretch each frame's tones to the full ramp, so flat skies do not become a wall of one glyph.
      let lo = 1;
      let hi = 0;
      for (let i = 0; i < data.length; i += 4) {
        const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        const seen = invert ? 1 - l : l;
        if (seen < lo) lo = seen;
        if (seen > hi) hi = seen;
      }
      const span = Math.max(hi - lo, 0.2);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const k = (y * cols + x) * 4;
          let r = data[k];
          let g = data[k + 1];
          let b = data[k + 2];
          let lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          if (invert) {
            lum = 1 - lum;
            const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / (Math.max(r, g, b) || 1);
            if (sat < 0.35) [r, g, b] = CREAM; // keep warm accents, turn ink to cream
          }
          const level = Math.pow(Math.min(1, Math.max(0, (lum - lo) / span)), 1.45);
          const index = Math.round(level * (RAMP.length - 1));
          if (index === 0) continue;
          // Keep each cell's hue but make its brightest channel bright, so every glyph reads on black.
          const top = Math.max(r, g, b) || 1;
          const gain = (110 + 145 * level) / top;
          ctx.fillStyle = `rgb(${Math.min(255, r * gain) | 0},${Math.min(255, g * gain) | 0},${Math.min(255, b * gain) | 0})`;
          ctx.fillText(RAMP[index], x * cw + cw / 2, y * ch + ch / 2);
        }
      }
    }

    raf = requestAnimationFrame(draw);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [mode, invert]);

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
        {mode === "ascii" && <canvas ref={canvasRef} className="media-ascii" aria-hidden="true" />}
      </div>
      <div className="toggle" role="group" aria-label={`View ${label} as`}>
        <button type="button" aria-pressed={mode === "video"} onClick={() => setMode("video")}>
          Video
        </button>
        <button type="button" aria-pressed={mode === "ascii"} onClick={() => setMode("ascii")}>
          ASCII
        </button>
      </div>
    </figure>
  );
}
