const PATHS = {
  shield: <path d="M12 3l7 3v6c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-3z" />,
  chart: <path d="M4 19h16M7 16V9m5 7V5m5 11v-6" />,
  umbrella: <path d="M12 4a8 8 0 018 8H4a8 8 0 018-8zm0 8v6a2 2 0 004 0" />,
  landmark: <path d="M4 20h16M5 20v-8m4 8v-8m5 8v-8m4 8v-8M3 12l9-6 9 6" />,
  logout: <path d="M15 17l5-5-5-5m5 5H9m1-8H6a2 2 0 00-2 2v9a2 2 0 002 2h4" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  external: (
    <path d="M14 5h5v5m0-5l-8 8M18 14v4a1 1 0 01-1 1H6a1 1 0 01-1-1V7a1 1 0 011-1h4" />
  ),
  arrow: <path d="M5 12h13m0 0l-5-5m5 5l-5 5" />,
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M9 3.5v4m6-4v4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5m0-8.2h.01" />
    </>
  ),
};

export default function Icon({ name, className, style }) {
  const path = PATHS[name] || PATHS.info;
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className || "icon"}
      style={style}
    >
      {path}
    </svg>
  );
}
