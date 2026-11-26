"use client";

import { VisibilityState } from "@tanstack/react-table";
import { useLocalStorage } from "@/hooks/use-local-storage";

// Single table configuration
type SingleTableConfig = {
  all: string[];
  defaultVisible: string[];
};

// Multi-tab table configuration
type MultiTableConfig<T extends string> = Record<T, SingleTableConfig>;

// Type guard for SingleTableConfig
function isSingleTableConfig(config: any): config is SingleTableConfig {
  return (
    config &&
    typeof config === "object" &&
    Array.isArray(config.all) &&
    Array.isArray(config.defaultVisible)
  );
}

// Generic hook for single table
export function useColumnVisibility<T extends SingleTableConfig>(
  storageKey: string,
  config: T,
): {
  columnVisibility: VisibilityState;
  setColumnVisibility: (visibility: VisibilityState) => void;
};

// Generic hook for multi-tab table
export function useColumnVisibility<T extends string>(
  storageKey: string,
  config: MultiTableConfig<T>,
): {
  columnVisibility: Record<T, VisibilityState>;
  setColumnVisibility: (tab: T, visibility: VisibilityState) => void;
};

// Implementation
export function useColumnVisibility<T extends string>(
  storageKey: string,
  config: SingleTableConfig | MultiTableConfig<T>,
):
  | {
      columnVisibility: VisibilityState;
      setColumnVisibility: (visibility: VisibilityState) => void;
    }
  | {
      columnVisibility: Record<T, VisibilityState>;
      setColumnVisibility: (tab: T, visibility: VisibilityState) => void;
    } {
  const isMultiTab = !isSingleTableConfig(config);
  const defaultsFor = ({ all, defaultVisible }: SingleTableConfig) =>
    Object.fromEntries(all.map((id) => [id, defaultVisible.includes(id)]));
  // Fill in every column so hidden-by-default columns stay explicit.
  const merge = (
    all: string[],
    next: VisibilityState,
    current: VisibilityState = {},
  ) =>
    Object.fromEntries(
      all.map((id) => [id, id in next ? next[id] : (current[id] ?? false)]),
    );

  const [state, setState] = useLocalStorage<any>(
    storageKey,
    isMultiTab
      ? Object.fromEntries(
          Object.entries(config as MultiTableConfig<T>).map(([tab, c]) => [
            tab,
            defaultsFor(c as SingleTableConfig),
          ]),
        )
      : defaultsFor(config as SingleTableConfig),
  );

  if (isMultiTab) {
    const multiConfig = config as MultiTableConfig<T>;
    return {
      columnVisibility: state as Record<T, VisibilityState>,
      setColumnVisibility: (tab: T, visibility: VisibilityState) =>
        setState({
          ...state,
          [tab]: merge(multiConfig[tab].all, visibility, state[tab]),
        }),
    };
  }

  return {
    columnVisibility: state as VisibilityState,
    setColumnVisibility: (visibility: VisibilityState) =>
      setState(merge((config as SingleTableConfig).all, visibility, state)),
  };
}
