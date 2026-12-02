// shortcut: placeholder institutions with made-up marks, replace with real approved customer logos before launch
export type LogoMark = "peaks" | "gate" | "sun" | "waves" | "ridge" | "acacia";

export const customerLogosContent = {
  label: "Trusted by finance and risk teams",
  logos: [
    { name: "Kivu Commercial", mark: "peaks" },
    { name: "Northgate Leasing", mark: "gate" },
    { name: "Lakeshore Micro", mark: "sun" },
    { name: "Great Lakes Savings", mark: "waves" },
    { name: "Highland Credit", mark: "ridge" },
    { name: "Savanna Trust", mark: "acacia" },
  ] satisfies { name: string; mark: LogoMark }[],
};

export type CustomerLogosContent = typeof customerLogosContent;
