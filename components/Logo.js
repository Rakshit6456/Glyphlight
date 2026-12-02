// A small halftone mark: the same dots as the favicon.
export default function Logo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <g fill="currentColor">
        <circle cx="9" cy="9" r="1.1" />
        <circle cx="16" cy="9" r="1.8" />
        <circle cx="23" cy="9" r="2.5" />
        <circle cx="9" cy="16" r="1.8" />
        <circle cx="16" cy="16" r="2.6" />
        <circle cx="23" cy="16" r="3.2" />
        <circle cx="9" cy="23" r="2.5" />
        <circle cx="16" cy="23" r="3.2" />
      </g>
      <circle cx="23" cy="23" r="3.9" fill="var(--accent)" />
    </svg>
  );
}
