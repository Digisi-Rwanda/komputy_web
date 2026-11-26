export type ScaleStat = { label: string; value: number; format?: Intl.NumberFormatOptions; suffix?: string };

export const scaleStats = {
  title: "Built for portfolios of every size",
  description:
    "From a single microfinance book to a regional bank, Komputy validates, computes and reconciles every run the same way.",
  // shortcut: placeholder headline figures, replace with real usage figures before launch
  stats: [
    { label: "Loans processed", value: 48300000, format: { notation: "compact", maximumFractionDigits: 1 } },
    { label: "Runs signed off", value: 12400, suffix: "+" },
    { label: "Reconciliation checks per run", value: 7 },
  ] as ScaleStat[],
  /** Counter duration in ms. */
  duration: 1000,
  globe: {
    markerColor: [0.078, 0.722, 0.651] as [number, number, number],
    markerElevation: 0.01,
    markerSize: 0.03,
    maxEvents: 5,
    // shortcut: placeholder markets, replace with real customer locations before launch
    markers: [
      [-1.9441, 30.0619], // Rwanda, Kigali
      [-1.2921, 36.8219], // Kenya, Nairobi
      [0.3476, 32.5825], // Uganda, Kampala
      [-6.7924, 39.2083], // Tanzania, Dar es Salaam
      [-4.4419, 15.2663], // DRC, Kinshasa
      [-3.3614, 29.3599], // Burundi, Bujumbura
      [-15.3875, 28.3228], // Zambia, Lusaka
      [5.6037, -0.187], // Ghana, Accra
      [6.5244, 3.3792], // Nigeria, Lagos
    ] as [number, number][],
  },
};
