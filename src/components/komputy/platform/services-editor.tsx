"use client";

import { useState } from "react";
import { Check, GripVertical, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Empty, Failed, Field, Loading, Panel } from "@/components/komputy/platform/shared";
import { useSession } from "@/lib/auth/session";
import { useCatalog, useSaveCatalog, type CatalogDraft, type Pkg } from "@/lib/platform/console";
import { cn } from "@/lib/utils";

/** PA6 services and packages editor with live public card preview and publish. */
export function ServicesEditor() {
  const q = useCatalog();
  const c = q.data?.draft ?? q.data?.published;
  if (q.isPending || q.error || !c)
    return (
      <PageShell title="Services & plans" description="Feeds the public pricing page. Changes go live when you publish." breadcrumbs={[{ name: "Platform", href: "/platform" }, { name: "Services & plans" }]}>
        {q.isPending ? <Loading /> : q.error ? <Failed error={q.error} /> : <Empty>No catalog yet.</Empty>}
      </PageShell>
    );
  return <Editor draft={c} published={q.data.published ?? c} />;
}

function Editor({ draft, published }: { draft: CatalogDraft; published: CatalogDraft }) {
  const save = useSaveCatalog();
  const isAdmin = useSession().staff === "admin";
  const trialDefaults = draft.trialDefaults;
  const tuples = (d: CatalogDraft) => d.services.map((x) => [x.name, x.status] as [string, string]);
  const [pub, setPub] = useState(() =>
    JSON.stringify([published.packages, tuples(published)]),
  );
  const serviceCatalog = tuples(draft);
  const packages = draft.packages;
  const [tab, setTab] = useState("packages");
  const [svcs, setSvcs] = useState(serviceCatalog);
  const [pkgs, setPkgs] = useState(packages);
  const [sel, setSel] = useState(() => Math.min(2, packages.length - 1));
  const [drag, setDrag] = useState<number | null>(null);
  const [initPkgs, initSvcs] = JSON.parse(pub) as [Pkg[], [string, string][]];
  const dirty = JSON.stringify([pkgs, svcs]) !== pub;
  const changes = dirty
    ? pkgs.filter((p, i) => JSON.stringify(p) !== JSON.stringify(initPkgs[i]))
        .length + svcs.filter((s, i) => s[1] !== initSvcs[i]?.[1]).length
    : 0;
  const up = (i: number, patch: Partial<Pkg>) =>
    setPkgs((x) =>
      x.map((p, j) =>
        j === i
          ? { ...p, ...patch }
          : patch.featured
            ? { ...p, featured: false }
            : p,
      ),
    );
  const p = pkgs[sel];
  return (
    <PageShell
      title="Services & plans"
      description="Feeds the public pricing page. Changes go live when you publish."
      breadcrumbs={[
        { name: "Platform", href: "/platform" },
        { name: "Services & plans" },
      ]}
      actions={
        <span className="flex items-center gap-3">
          {dirty && (
            <span className="flex items-center gap-2 text-sm text-content-warning">
              <span className="size-2 rounded-full bg-content-warning" />
              {changes || 1} unpublished change{changes === 1 ? "" : "s"}
            </span>
          )}
          <Button
            variant="primary"
            className="w-fit"
            text="Publish changes"
            disabled={!dirty || !isAdmin}
            loading={save.isPending}
            onClick={() =>
              save.mutate(
                { draft: { services: svcs.map(([name, status]) => ({ name, status: status as "live" | "soon" | "hidden" })), packages: pkgs, trialDefaults }, publish: true },
                {
                  onSuccess: () => {
                    setPub(JSON.stringify([pkgs, svcs]));
                    toast.success("Published to /pricing");
                  },
                  onError: (e) => toast.error(e.message),
                },
              )
            }
          />
        </span>
      }
    >
      <ToggleGroup
        className="w-fit"
        selected={tab}
        selectAction={setTab}
        options={[
          { value: "services", label: "Services" },
          { value: "packages", label: "Packages" },
          { value: "trial", label: "Trial defaults" },
        ]}
      />
      {tab === "services" && (
        <ul className="divide-y divide-border-subtle rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
          {svcs.map(([n, s], i) => (
            <li key={n} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="flex-1 text-sm font-medium text-content-emphasis">
                {n}
              </span>
              <Select
                aria-label={`Status of ${n}`}
                value={s}
                className="w-44"
                onChange={(e) =>
                  setSvcs((x) =>
                    x.map((y, j) => (j === i ? [y[0], e.target.value] : y)),
                  )
                }
              >
                <option value="live">Live</option>
                <option value="soon">Coming soon</option>
                <option value="hidden">Hidden</option>
              </Select>
            </li>
          ))}
        </ul>
      )}
      {tab === "trial" && (
        <ul className="divide-y divide-border-subtle rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
          {trialDefaults.map(([n, d]) => (
            <li
              key={n}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <span className="font-medium text-content-emphasis">{n}</span>
              <span className="font-mono text-xs text-content-default">
                {d}
              </span>
            </li>
          ))}
        </ul>
      )}
      {tab === "packages" && (
        <div className="grid gap-6 xl:grid-cols-[220px_minmax(0,1fr)_320px]">
          <ul className="flex flex-col gap-2">
            {pkgs.map((x, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={sel === i}
                  onClick={() => setSel(i)}
                  className={cn(
                    "flex w-full flex-col rounded-lg border bg-bg-default px-3 py-2 text-left transition-colors",
                    sel === i
                      ? "border-brand-500 ring-2 ring-brand-500/20"
                      : "border-border-subtle hover:border-border-emphasis",
                  )}
                >
                  <span className="text-sm font-medium text-content-emphasis">
                    {x.name}
                  </span>
                  <span className="text-xs text-content-subtle">
                    {x.price} {x.unit}
                    {x.featured && " · Most popular"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Panel>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name">
                <Input
                  value={p.name}
                  onChange={(e) => up(sel, { name: e.target.value })}
                />
              </Field>
              <Field label="Price">
                <Input
                  value={p.price}
                  onChange={(e) => up(sel, { price: e.target.value })}
                />
              </Field>
              <Field label="Unit">
                <Input
                  value={p.unit}
                  onChange={(e) => up(sel, { unit: e.target.value })}
                />
              </Field>
              <Field label="CTA label">
                <Input
                  value={p.cta}
                  onChange={(e) => up(sel, { cta: e.target.value })}
                  maxLength={24}
                />
              </Field>
            </div>
            <label className="flex items-start gap-3">
              <Switch
                checked={p.featured}
                fn={(v: boolean) => up(sel, { featured: v })}
                aria-label="Most popular"
                className="mt-0.5"
              />
              <span>
                <span className="block text-sm font-medium text-content-emphasis">
                  Most popular
                </span>
                <span className="block text-xs text-content-subtle">
                  Only one package can be highlighted.
                </span>
              </span>
            </label>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-content-emphasis">
                Features (drag to reorder)
              </span>
              {p.features.map((ft, i) => (
                <div
                  key={i}
                  draggable
                  onDragStart={() => setDrag(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (drag == null) return;
                    const f = [...p.features];
                    const [m] = f.splice(drag, 1);
                    f.splice(i, 0, m);
                    up(sel, { features: f });
                    setDrag(null);
                  }}
                  className="flex items-center gap-2"
                >
                  <GripVertical
                    aria-hidden
                    className="size-4 shrink-0 cursor-grab text-content-muted"
                  />
                  <Input
                    aria-label={`Feature ${i + 1}`}
                    value={ft}
                    onChange={(e) =>
                      up(sel, {
                        features: p.features.map((x, j) =>
                          j === i ? e.target.value : x,
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Remove feature ${i + 1}`}
                    onClick={() =>
                      up(sel, {
                        features: p.features.filter((_, j) => j !== i),
                      })
                    }
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-content-subtle hover:bg-bg-muted"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
              <Button
                size="sm"
                variant="secondary"
                className="w-fit"
                icon={<Plus className="size-4" />}
                text="Add feature"
                onClick={() => up(sel, { features: [...p.features, ""] })}
              />
            </div>
          </Panel>
          <aside className="flex h-fit flex-col gap-3">
            <span className="w-fit rounded-md bg-bg-muted px-1.5 py-0.5 font-mono text-xs text-content-subtle">
              PREVIEW
            </span>
            <div
              className={cn(
                "flex flex-col gap-4 rounded-xl border bg-bg-default p-6 shadow-sm",
                p.featured ? "border-brand-500" : "border-border-subtle",
              )}
            >
              {p.featured && <ToneBadge tone="info">Most popular</ToneBadge>}
              <p className="text-base font-semibold text-content-emphasis">
                {p.name || "Untitled"}
              </p>
              <p>
                <span className="font-display text-3xl font-semibold tracking-tight text-content-emphasis">
                  {p.price}
                </span>{" "}
                <span className="text-sm text-content-subtle">{p.unit}</span>
              </p>
              <ul className="flex flex-col gap-1.5">
                {p.features.filter(Boolean).map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-sm text-content-default"
                  >
                    <Check className="size-4 text-brand-600" />
                    {f}
                  </li>
                ))}
              </ul>
              <span
                className={cn(
                  "inline-flex h-10 items-center justify-center rounded-lg text-sm font-medium",
                  p.featured
                    ? "bg-brand-600 text-white"
                    : "bg-bg-inverted text-content-inverted",
                )}
              >
                {p.cta || "No button"}
              </span>
            </div>
          </aside>
        </div>
      )}
      <p className="text-xs text-content-subtle">
        Trial defaults:{" "}
        {trialDefaults
          .map(
            ([n, d]) =>
              `${n.replace("Expected Credit Loss", "ECL").replace("Lease Accounting", "Leases")} ${d}`,
          )
          .join(" · ")}
      </p>
    </PageShell>
  );
}
