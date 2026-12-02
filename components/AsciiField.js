"use client";

import { useEffect, useRef } from "react";

// Dark to dense. The shimmering background and the headline are both drawn from this.
const RAMP = " .·:-=+*#%@";
const SOLID = RAMP.length - 1;

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * A field of moving characters that fills its parent.
 * `lines` is an optional list of headline words, formed out of the densest glyphs.
 */
export default function AsciiField({ lines = [], fontSize = 14, className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colors = ["#ece6d8", "#ee5a3a"];
    const pointer = { x: -99, y: -99, power: 0 };
    let grid = null;
    let frame = 0;
    let visible = true;
    let last = 0;
    let cancelled = false;

    function build() {
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const family = getComputedStyle(canvas).fontFamily;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${fontSize}px ${family}`;
      const cw = ctx.measureText("M").width;
      const ch = Math.round(fontSize * 1.2);
      const cols = Math.ceil(width / cw) + 1;
      const rows = Math.ceil(height / ch) + 1;

      // One small picture of every glyph in both colours, so a frame is only image copies.
      const atlas = colors.map((color) =>
        [...RAMP].map((glyph) => {
          const tile = document.createElement("canvas");
          tile.width = Math.ceil(cw * dpr);
          tile.height = Math.ceil(ch * dpr);
          const t = tile.getContext("2d");
          t.scale(dpr, dpr);
          t.font = `${fontSize}px ${family}`;
          t.fillStyle = color;
          t.textBaseline = "middle";
          t.textAlign = "center";
          t.fillText(glyph, cw / 2, ch / 2 + 1);
          return tile;
        }),
      );

      grid = { width, height, dpr, cw, ch, cols, rows, atlas, mask: null, which: null };
      if (lines.length) buildMask(grid);
    }

    // Draw the words once, off screen, and keep which cells they cover.
    function buildMask(g) {
      const { cols, rows, cw, ch, width, height } = g;
      const mask = new Float32Array(cols * rows);
      const which = new Uint8Array(cols * rows);
      const probe = document.createElement("canvas");
      probe.width = cols;
      probe.height = rows;
      const p = probe.getContext("2d", { willReadFrequently: true });
      p.scale(1 / cw, 1 / ch); // so type is drawn in screen pixels, onto a grid of cells
      const face = '900 100px "Arial Black", "Helvetica Neue", Arial, sans-serif';
      p.font = face;
      const widest = Math.max(...lines.map((line) => p.measureText(line).width));
      const size = Math.min((100 * width * (width < 700 ? 0.86 : 0.62)) / widest, height * 0.38);
      p.font = face.replace("100px", `${size}px`);
      p.textAlign = "center";
      p.textBaseline = "middle";
      const lead = size * 0.9;
      const top = height * 0.5 - (lead * (lines.length - 1)) / 2;
      lines.forEach((line, i) => {
        p.clearRect(0, 0, width, height);
        p.fillStyle = "#fff";
        p.fillText(line, width / 2, top + i * lead);
        const data = p.getImageData(0, 0, cols, rows).data;
        for (let k = 0; k < cols * rows; k++) {
          const a = data[k * 4 + 3] / 255;
          if (a > mask[k]) {
            mask[k] = a;
            which[k] = i;
          }
        }
      });
      g.mask = mask;
      g.which = which;
    }

    function draw(time) {
      if (!grid) return;
      const { dpr, cw, ch, cols, rows, atlas, mask, which, width, height } = grid;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const px = pointer.x / cw;
      const py = pointer.y / ch;
      const hx = cols * 0.72;
      const hy = rows * 0.38;
      pointer.power *= 0.95;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let v =
            0.5 +
            0.17 * Math.sin(x * 0.07 + time * 0.5) +
            0.15 * Math.sin(y * 0.12 - time * 0.35) +
            0.17 * Math.sin((x * 0.6 + y) * 0.05 + time * 0.22) +
            0.2 * Math.sin(Math.hypot(x - hx, (y - hy) * 1.9) * 0.12 - time * 0.9);
          if (pointer.power > 0.02) {
            const d = Math.hypot(x - px, (y - py) * 1.9);
            v += Math.exp(-(d * d) / 160) * Math.sin(d * 0.8 - time * 7) * 0.45 * pointer.power;
          }
          const i = y * cols + x;
          const m = mask ? mask[i] : 0;
          let glyph;
          let alpha;
          let color = 0;
          if (m > 0.3) {
            // The headline: the densest glyphs, shimmering a little.
            const shimmer = (Math.sin(x * 0.9 + y * 1.3 + time * 2.2) + 1) * 0.5;
            glyph = clamp(Math.round(SOLID - 3 + m * 2 + shimmer * 2), 6, SOLID);
            alpha = 0.78 + 0.22 * shimmer;
            color = which[i] === lines.length - 1 && lines.length > 1 ? 1 : 0;
          } else {
            const level = clamp(v);
            glyph = Math.floor(Math.pow(level, 2) * SOLID * (mask ? 0.62 : 1));
            alpha = 0.14 + 0.5 * level;
            if (mask) alpha *= 0.55;
            if (v > 1.02 && !mask) color = 1;
          }
          if (glyph > 0) {
            ctx.globalAlpha = alpha;
            ctx.drawImage(atlas[color][glyph], x * cw, y * ch, cw, ch);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    function tick(now) {
      if (cancelled) return;
      frame = requestAnimationFrame(tick);
      if (!visible || now - last < 33) return;
      last = now;
      draw(now / 1000);
    }

    function move(e) {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.power = 1;
    }

    const resizer = new ResizeObserver(() => {
      build();
      if (reduce) draw(4);
    });
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });

    document.fonts.ready.then(() => {
      if (cancelled) return;
      build();
      resizer.observe(parent);
      watcher.observe(canvas);
      if (reduce) draw(4);
      else frame = requestAnimationFrame(tick);
    });
    if (!reduce) window.addEventListener("pointermove", move, { passive: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizer.disconnect();
      watcher.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [lines, fontSize]);

  return <canvas ref={canvasRef} className={`ascii-field ${className}`} aria-hidden="true" />;
}
