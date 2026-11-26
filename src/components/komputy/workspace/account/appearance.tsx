"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SettingsRow, SettingsSection } from "@/components/blocks/dashboard/settings-section";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { applyDensity, applyMotion, readPrefs, saveNegatives } from "@/lib/appearance";
import { useSetAppearance } from "@/lib/workspace/account";

/** NA5.1 density, reduce motion, negatives format. Komputy has one light theme. */
export function Appearance() {
  const [p, setP] = useState({ density: "comfortable", motion: false, negatives: "parens" });
  // Applied locally at once; also synced to the account so other browsers pick it up.
  const sync = useSetAppearance().mutate;
  // Prefs live in localStorage, which only exists after mount.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setP(readPrefs()), []);
  return (
    <SettingsSection title="Appearance" description="Saved to your account.">
      <SettingsRow title="Density" description="Compact fits more rows in tables.">
        <ToggleGroup selected={p.density} selectAction={(d) => { applyDensity(d); sync({ density: d }); setP((x) => ({ ...x, density: d })); }} options={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]} />
      </SettingsRow>
      <SettingsRow title="Reduce motion" description="Turns off animations. We also follow your system setting." htmlFor="reduce-motion">
        <Switch id="reduce-motion" checked={p.motion} fn={(v: boolean) => { applyMotion(v); sync({ motion: v ? "reduce" : "" }); setP((x) => ({ ...x, motion: v })); }} />
      </SettingsRow>
      <SettingsRow title="Number negatives" description="Used in exports and reports.">
        <ToggleGroup selected={p.negatives} selectAction={(v) => { saveNegatives(v); sync({ negatives: v }); setP((x) => ({ ...x, negatives: v })); toast.success("Saved for exports and reports"); }} options={[{ value: "parens", label: "(1,240.00)" }, { value: "minus", label: "Minus sign" }]} optionClassName="normal-case" />
      </SettingsRow>
    </SettingsSection>
  );
}
