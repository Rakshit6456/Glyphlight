"use client";

import { useState } from "react";

export default function CopyCommand({ command, label }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const area = document.createElement("textarea");
      area.value = command;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  }

  return (
    <div className="command">
      {label && <span className="command-label">{label}</span>}
      <div className="command-row">
        <code>
          <span aria-hidden="true">$ </span>
          {command}
        </code>
        <button type="button" onClick={copy} aria-label={`Copy command: ${command}`}>
          {done ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
