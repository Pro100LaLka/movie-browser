function GlobeIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      className={className}
    >
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="12" rx="4.25" ry="9.5" />
      <path d="M3 9h18M3 15h18" />
    </svg>
  );
}

export default GlobeIcon;
