"use client";

import { useState } from "react";
import { PALETTES } from "@/lib/pieces";

export default function ReliefGallery() {
  const [active, setActive] = useState(PALETTES[0]);

  return (
    <div className="relief">
      <div className="relief-sheet">
        {/* All five are in the page already, so switching is instant. */}
        {PALETTES.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.id}
            src={p.src}
            alt={`Relief poster in the ${p.name} palette, seed ${p.seed}`}
            loading="lazy"
            data-on={p.id === active.id}
            width="1000"
            height="1414"
          />
        ))}
      </div>
      <div className="relief-pick" role="group" aria-label="Choose a palette">
        {PALETTES.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === active.id}
            onClick={() => setActive(p)}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {p.name}
            <small>seed {p.seed}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
