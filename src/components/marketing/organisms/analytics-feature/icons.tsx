type P = { className?: string };
const s = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" } as const;

export function ReceiptIcon({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <line {...s} x1="16.25" x2="1.75" y1="2.75" y2="2.75" />
        <line {...s} x1="5.75" x2="9.25" y1="11.25" y2="11.25" />
        <line {...s} x1="5.75" x2="9.25" y1="8.25" y2="8.25" />
        <line {...s} x1="11.75" x2="12.25" y1="11.25" y2="11.25" />
        <line {...s} x1="11.75" x2="12.25" y1="8.25" y2="8.25" />
        <polyline {...s} points="14.75 5.75 14.75 16.25 12 14.75 9 16.25 6 14.75 3.25 16.25 3.25 5.75" />
      </g>
    </svg>
  );
}

export function ChartLineIcon({ className }: P) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g {...s}>
        <path d="M2.75 10.75L6.396 7.10401C6.591 6.90901 6.908 6.90901 7.103 7.10401L10.396 10.397C10.591 10.592 10.908 10.592 11.103 10.397L15.249 6.25101" />
        <path d="M2.75 2.75V12.75C2.75 13.855 3.645 14.75 4.75 14.75H15.25" />
      </g>
    </svg>
  );
}

export function UserFocusIcon({ className }: P) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <circle {...s} cx="9" cy="6.5" r="2" />
        <path {...s} d="M5.402,13.25c.649-1.332,2.016-2.25,3.598-2.25s2.949,.918,3.598,2.25" />
        <path {...s} d="M15.75,11.75v2c0,1.105-.895,2-2,2h-2" />
        <path {...s} d="M6.25,15.75h-2c-1.105,0-2-.895-2-2v-2" />
        <path {...s} d="M2.25,6.25v-2c0-1.105,.895-2,2-2h2" />
        <path {...s} d="M11.75,2.25h2c1.105,0,2,.895,2,2v2" />
      </g>
    </svg>
  );
}

export function CursorRaysIcon({ className }: P) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <path {...s} d="M8.095,7.778l7.314,2.51c.222,.076,.226,.388,.007,.47l-3.279,1.233c-.067,.025-.121,.079-.146,.146l-1.233,3.279c-.083,.219-.394,.215-.47-.007l-2.51-7.314c-.068-.197,.121-.385,.318-.318Z" />
        <line {...s} x1="12.031" x2="16.243" y1="12.031" y2="16.243" />
        <line {...s} x1="7.75" x2="7.75" y1="1.75" y2="3.75" />
        <line {...s} x1="11.993" x2="10.578" y1="3.507" y2="4.922" />
        <line {...s} x1="3.507" x2="4.922" y1="11.993" y2="10.578" />
        <line {...s} x1="1.75" x2="3.75" y1="7.75" y2="7.75" />
        <line {...s} x1="3.507" x2="4.922" y1="3.507" y2="4.922" />
      </g>
    </svg>
  );
}

export function UserPlusIcon({ className }: P) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <circle {...s} cx="9" cy="4.5" r="2.75" />
        <line {...s} x1="17.25" x2="12.25" y1="14.75" y2="14.75" />
        <line {...s} x1="14.75" x2="14.75" y1="12.25" y2="17.25" />
        <path {...s} d="M12.633,10.932c-1.024-.738-2.274-1.182-3.633-1.182-2.551,0-4.739,1.53-5.709,3.72-.365,.825,.087,1.774,.947,2.045,1.225,.386,2.846,.734,4.762,.734,.422,0,.824-.023,1.217-.053" />
      </g>
    </svg>
  );
}

export function InvoiceDollarIcon({ className }: P) {
  return (
    <svg className={className} height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
      <g fill="currentColor">
        <path {...s} d="M14.75,3.75v12.5l-2.75-1.5-3,1.5-3-1.5-2.75,1.5V3.75c0-1.105,.895-2,2-2h7.5c1.105,0,2,.895,2,2Z" />
        <path {...s} d="M10.724,6.556c-.374-.885-1.122-1.086-1.688-1.086-.526,0-1.907,.28-1.779,1.606,.09,.931,.967,1.277,1.734,1.414s1.88,.429,1.907,1.551c.023,.949-.83,1.597-1.861,1.597-.985,0-1.67-.383-1.934-1.25" />
        <line {...s} x1="9" x2="9" y1="4.75" y2="5.47" />
        <line {...s} x1="9" x2="9" y1="11.638" y2="12.25" />
      </g>
    </svg>
  );
}

export function DubLinkLogo({ className }: P) {
  return (
    <svg className={className} fill="none" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 50C0 22.3858 22.3858 0 50 0V0C77.6142 0 100 22.3858 100 50V50C100 77.6142 77.6142 100 50 100V100C22.3858 100 0 77.6142 0 50V50Z" fill="black" />
      <circle cx="33.1462" cy="59.4802" fill="white" r="11.7243" />
      <path d="M38.3164 24.7188L59.2968 24.7187L79.2487 71.2046H58.2683L38.3164 24.7188Z" fill="white" />
    </svg>
  );
}

export function LinkChainIcon({ className }: P) {
  return (
    <svg className={className} fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24">
      <path d="M15 7h3a5 5 0 015 5 5 5 0 01-5 5h-3m-6 0H6a5 5 0 01-5-5 5 5 0 015-5h3" />
      <path d="M8 12h8" />
    </svg>
  );
}

export function PlayIcon({ className }: P) {
  return (
    <svg className={className} fill="currentColor" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}

export const analyticsFeatureIcons = { stages: ReceiptIcon, trend: ChartLineIcon, segments: UserFocusIcon };
