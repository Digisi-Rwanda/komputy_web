const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" } as const;

export function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <ellipse cx="9" cy="9" rx="7.25" ry="3" {...stroke} />
        <ellipse cx="9" cy="9" rx="3" ry="7.25" {...stroke} />
        <circle cx="9" cy="9" r="7.25" {...stroke} />
      </g>
    </svg>
  );
}

export function ToggleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <path d="M7.408,2.25h5.342c1.381,0,2.5,1.119,2.5,2.5h0c0,1.381-1.119,2.5-2.5,2.5H7.408" {...stroke} />
        <path d="M10.591,15.75H5.25c-1.381,0-2.5-1.119-2.5-2.5h0c0-1.381,1.119-2.5,2.5-2.5h5.344" {...stroke} />
        <circle cx="5.75" cy="4.75" r="3" {...stroke} />
        <circle cx="12.25" cy="13.25" r="3" {...stroke} />
      </g>
    </svg>
  );
}

export function QrIcon({ className }: { className?: string }) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <rect height="5" rx="1" ry="1" width="5" x="2.75" y="2.75" {...stroke} />
        <rect height="5" rx="1" ry="1" width="5" x="10.25" y="2.75" {...stroke} />
        <rect height="5" rx="1" ry="1" width="5" x="2.75" y="10.25" {...stroke} />
        <rect fill="currentColor" height="1.5" stroke="none" width="1.5" x="4.5" y="4.5" />
        <rect fill="currentColor" height="1.5" stroke="none" width="1.5" x="12" y="4.5" />
        <rect fill="currentColor" height="1.5" stroke="none" width="1.5" x="4.5" y="12" />
        <rect fill="currentColor" height="1.5" stroke="none" width="1.5" x="14.5" y="14.5" />
        <rect fill="currentColor" height="1.5" stroke="none" width="1.5" x="13" y="13" />
        <rect fill="currentColor" height="1.5" stroke="none" width="1.5" x="14.5" y="11.5" />
        <rect fill="currentColor" height="1.5" stroke="none" width="2" x="11" y="14.5" />
        <rect fill="currentColor" height="3" stroke="none" width="1.5" x="9.5" y="11.5" />
        <rect fill="currentColor" height="1.5" stroke="none" width="3.5" x="11" y="10" />
      </g>
    </svg>
  );
}
