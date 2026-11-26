"use client";

import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/icons/loading-spinner";
import { CircleXmark } from "@/components/icons/nucleo/circle-xmark";
import { Magnifier } from "@/components/icons/nucleo/magnifier";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type InputHTMLAttributes,
} from "react";
import { useDebouncedCallback } from "use-debounce";

export interface SearchBoxProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "value" | "defaultValue" | "onChange" | "size"
  > {
  value?: string;
  defaultValue?: string;
  /** Fires on every keystroke. */
  onValueChange?: (value: string) => void;
  /** Fires after the user stops typing for `debounceMs`. */
  onDebouncedChange?: (value: string) => void;
  debounceMs?: number;
  loading?: boolean;
  /** Global key that focuses the input; `null` to disable. Default "/". */
  shortcut?: string | null;
  inputClassName?: string;
}

export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(
  (
    {
      value: valueProp,
      defaultValue = "",
      onValueChange,
      onDebouncedChange,
      debounceMs = 300,
      loading,
      shortcut = "/",
      placeholder = "Search...",
      className,
      inputClassName,
      disabled,
      ...props
    },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current!);

    const [inner, setInner] = useState(defaultValue);
    const value = valueProp ?? inner;
    const debounced = useDebouncedCallback(
      (v: string) => onDebouncedChange?.(v),
      debounceMs,
    );

    const set = (v: string) => {
      if (valueProp === undefined) setInner(v);
      onValueChange?.(v);
    };

    useEffect(() => {
      if (!shortcut) return;
      const onKeyDown = (e: KeyboardEvent) => {
        const t = e.target as HTMLElement;
        if (
          e.key === shortcut &&
          !e.metaKey &&
          !e.ctrlKey &&
          !["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) &&
          !t.isContentEditable
        ) {
          e.preventDefault();
          inputRef.current?.focus();
        }
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }, [shortcut]);

    const clear = () => {
      debounced.cancel(); // a pending keystroke would otherwise restore the term
      set("");
      onDebouncedChange?.("");
      inputRef.current?.focus();
    };

    return (
      <div className={cn("relative w-full", className)}>
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          {loading && value ? (
            <LoadingSpinner className="size-4" />
          ) : (
            <Magnifier className="size-4 text-content-subtle" aria-hidden />
          )}
        </div>
        <input
          ref={inputRef}
          type="search"
          role="searchbox"
          autoCapitalize="none"
          autoComplete="off"
          placeholder={placeholder}
          disabled={disabled}
          value={value}
          onChange={(e) => {
            set(e.target.value);
            debounced(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") value ? clear() : e.currentTarget.blur();
          }}
          className={cn(
            "peer h-9 w-full rounded-lg border border-border-subtle bg-bg-default pl-9 pr-9 text-sm text-content-emphasis outline-none",
            "placeholder:text-content-muted transition-[border-color,box-shadow] duration-150",
            "focus:border-border-emphasis focus:ring-4 focus:ring-border-subtle/60",
            "disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:text-content-subtle",
            "[&::-webkit-search-cancel-button]:hidden",
            inputClassName,
          )}
          {...props}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 peer-focus:[&>kbd]:hidden">
          {value ? (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear search"
              className="rounded p-0.5 text-content-subtle outline-none transition-colors hover:text-content-emphasis focus-visible:ring-2 focus-visible:ring-border-emphasis"
            >
              <CircleXmark className="size-4" />
            </button>
          ) : (
            shortcut && (
              <kbd className="pointer-events-none hidden rounded border border-border-subtle bg-bg-muted px-1.5 font-mono text-[11px] leading-5 text-content-subtle sm:inline-block">
                {shortcut}
              </kbd>
            )
          )}
        </div>
      </div>
    );
  },
);
SearchBox.displayName = "SearchBox";
