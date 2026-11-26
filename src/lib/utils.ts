// Pure helpers used across the component library (trimmed from @dub/utils).
import { clsx, type ClassValue } from "clsx";
import type { MouseEvent } from "react";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const GOOGLE_FAVICON_URL = "https://www.google.com/s2/favicons?sz=64&domain_url=";
export const DEFAULT_PAGINATION_LIMIT = 100;
export type FilterOperator = "IS" | "IS_NOT" | "IS_ONE_OF" | "IS_NOT_ONE_OF";
const SAFE_LINK_SCHEMES = new Set(["http:", "https:", "mailto:"]);

const AVATAR_THEMES = [
  // Blues
  { bg: "#DBEAFE", fg: "#2B7FFF" },
  { bg: "#DFF2FE", fg: "#00A6F4" },
  // Greens
  { bg: "#DCFCE7", fg: "#00C951" },
  { bg: "#ECFCCA", fg: "#7CCF00" },
  { bg: "#D0FAE5", fg: "#00BC7D" },
  { bg: "#CBFBF1", fg: "#00BBA7" },
  { bg: "#CEFAFE", fg: "#00B8DB" },
  // Purples
  { bg: "#E0E7FF", fg: "#615FFF" },
  { bg: "#EDE9FE", fg: "#8E51FF" },
  { bg: "#F3E8FF", fg: "#AD46FF" },
  // Pinks
  { bg: "#FAE8FF", fg: "#E12AFB" },
  { bg: "#FCE7F3", fg: "#F6339A" },
  // Reds
  { bg: "#FFE2E2", fg: "#FB2C36" },
  { bg: "#FFE4E6", fg: "#FF2056" },
  // Oranges & Yellows
  { bg: "#FFEDD4", fg: "#FF6900" },
  { bg: "#FEF3C6", fg: "#FD9A00" },
  { bg: "#FEF9C2", fg: "#EFB100" },
  // Grays
  { bg: "#F5F5F5", fg: "#404040" },
  { bg: "#FAFAFA", fg: "#FAFAFA" },
] as const;

function hashCode(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export function getAvatarTheme(
  seed?: string | null,
): (typeof AVATAR_THEMES)[number] {
  if (!seed) {
    return AVATAR_THEMES[Math.floor(Math.random() * AVATAR_THEMES.length)];
  }
  const index = hashCode(seed) % AVATAR_THEMES.length;
  return AVATAR_THEMES[index];
}

// capitalize first character of each word in a string
export function capitalize(str?: string | null) {
  if (!str || typeof str !== "string") return str;
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const truncate = (
  str: string | null | undefined,
  length: number,
): string | null => {
  if (!str || str.length <= length) return str ?? null;
  return `${str.slice(0, length - 3)}...`;
};

export const pluralize = (
  word: string,
  count: number,
  options: {
    plural?: string;
  } = {},
) => {
  if (count === 1) {
    return word;
  }

  // Use custom plural form if provided, otherwise add 's'
  return options.plural || `${word}s`;
};

export function nFormatter(
  number?: number | bigint,
  opts: { digits?: number; full?: boolean } = {
    digits: 1,
  },
) {
  const num = number !== undefined ? Number(number) : undefined;

  if (!num) {
    return "0";
  }

  if (opts.full) {
    return Intl.NumberFormat("en-US").format(num);
  }

  const rx = /\.0+$|(\.[0-9]*[1-9])0+$/;

  if (num < 1) {
    return num.toFixed(opts.digits).replace(rx, "$1");
  }

  const lookup = [
    { value: 1, symbol: "" },
    { value: 1e3, symbol: "K" },
    { value: 1e6, symbol: "M" },
    { value: 1e9, symbol: "G" },
    { value: 1e12, symbol: "T" },
    { value: 1e15, symbol: "P" },
    { value: 1e18, symbol: "E" },
  ];
  var item = lookup
    .slice()
    .reverse()
    .find(function (item) {
      return num >= item.value;
    });
  return item
    ? (num / item.value).toFixed(opts.digits).replace(rx, "$1") + item.symbol
    : "0";
}

type DeepEqual = (
  obj1: Record<string, any>,
  obj2: Record<string, any>,
) => boolean;

export const deepEqual: DeepEqual = (obj1, obj2) => {
  if (obj1 === obj2) {
    return true;
  }

  if (
    typeof obj1 !== "object" ||
    typeof obj2 !== "object" ||
    obj1 === null ||
    obj2 === null
  ) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (const key of keys1) {
    if (!keys2.includes(key) || !deepEqual(obj1[key], obj2[key])) {
      return false;
    }
  }

  return true;
};

/**
 * Sorts an array using the specified compare function, preserving the order
 * of elements that compare equally.
 */
export const stableSort = <T>(arr: T[], compare: (a: T, b: T) => number) =>
  arr
    .map((item, index) => ({ item, index }))
    .sort((a, b) => compare(a.item, b.item) || a.index - b.index)
    .map(({ item }) => item);


export function isClickOnInteractiveChild(e: MouseEvent) {
  // Traverse up the DOM tree to see if there's a clickable element between this card and the click
  for (
    let target = e.target as HTMLElement, i = 0;
    target && target !== e.currentTarget && i < 50; // Only go 50 levels deep
    target = target.parentElement as HTMLElement, i++
  ) {
    // Don't trigger onClick if a clickable element inside the card was clicked
    if (
      ["button", "a", "input", "textarea"].includes(
        target.tagName.toLowerCase(),
      ) ||
      target.getAttribute("role") === "dialog" ||
      target.id === "modal-backdrop" ||
      [
        "data-radix-popper-content-wrapper",
        "data-vaul-overlay",
        "data-vaul-drawer",
      ].some((attr) => target.getAttribute(attr) !== null)
    )
      return true;
  }

  return false;
}

export const resizeImage = (
  file: File,
  opts: {
    width: number;
    height: number;
    quality?: number;
  } = {
    width: 1200, // Desired output width
    height: 630, // Desired output height
    quality: 1.0, // Set quality to maximum
  },
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const targetWidth = opts.width;
        const targetHeight = opts.height;
        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
        ctx.imageSmoothingQuality = "high"; // Set image smoothing quality to high

        // Calculating the aspect ratio
        const sourceWidth = img.width;
        const sourceHeight = img.height;
        const sourceAspectRatio = sourceWidth / sourceHeight;
        const targetAspectRatio = targetWidth / targetHeight;

        let drawWidth: number;
        let drawHeight: number;
        let offsetX = 0;
        let offsetY = 0;

        // Adjust drawing sizes based on the aspect ratio
        if (sourceAspectRatio > targetAspectRatio) {
          // Source is wider
          drawHeight = sourceHeight;
          drawWidth = sourceHeight * targetAspectRatio;
          offsetX = (sourceWidth - drawWidth) / 2;
        } else {
          // Source is taller or has the same aspect ratio
          drawWidth = sourceWidth;
          drawHeight = sourceWidth / targetAspectRatio;
          offsetY = (sourceHeight - drawHeight) / 2;
        }

        // Draw the image onto the canvas
        ctx.drawImage(
          img,
          offsetX,
          offsetY,
          drawWidth,
          drawHeight,
          0,
          0,
          targetWidth,
          targetHeight,
        );

        // Convert the canvas to a base64 string
        const base64Image = canvas.toDataURL("image/jpeg", opts.quality);
        resolve(base64Image);
      };
      img.onerror = (error) =>
        reject(new Error("Image loading error: " + error));
    };
    reader.onerror = (error) => reject(new Error("FileReader error: " + error));
    reader.readAsDataURL(file);
  });
};



export const isZeroDecimalCurrency = (currency: string) =>
  [
    "BIF",
    "CLP",
    "DJF",
    "GNF",
    "JPY",
    "KMF",
    "KRW",
    "MGA",
    "PYG",
    "RWF",
    "UGX",
    "VND",
    "VUV",
    "XAF",
    "XOF",
    "XPF",
  ].includes(currency.toUpperCase());

/**
 * Normalize a cents value from Prisma (number before migration, bigint after) to number.
 * Use for display, JSON serialization, and anywhere a number is required.
 */
export function toCentsNumber(
  value: number | bigint | null | undefined,
): number {
  if (value == null) return 0;
  return typeof value === "bigint" ? Number(value) : value;
}


interface CurrencyFormatterOptions extends Intl.NumberFormatOptions {
  trailingZeroDisplay?: "auto" | "stripIfInteger";
}

export const currencyFormatter = (
  valueInCents: number | bigint,
  options?: CurrencyFormatterOptions,
) => {
  const cents = toCentsNumber(valueInCents);
  const currency = options?.currency || "USD";
  return Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    trailingZeroDisplay: isZeroDecimalCurrency(currency)
      ? "stripIfInteger"
      : "auto",
    ...options,
  } as CurrencyFormatterOptions).format(
    isZeroDecimalCurrency(currency) ? cents : cents / 100,
  );
};

/**
 * Formats a file size in bytes to a human-readable string (KB, MB, GB)
 * @param bytes File size in bytes
 * @param decimals Number of decimal places to show
 * @returns Formatted file size string
 */
export function formatFileSize(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return (
    parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + " " + sizes[i]
  );
}


// formats a percentage (0 to 100) with up to `digits` decimals, without the % sign
// a value too small to show (for example 0.004 with 2 digits) reads "< 0.01" instead of "0"
export function formatPercentage(
  value: number,
  { digits = 2 }: { digits?: number } = {},
) {
  const smallest = 10 ** -digits;

  return value > 0 && value < smallest
    ? `< ${smallest}`
    : nFormatter(value, { digits });
}

export const formatDate = (
  datetime: Date | string,
  options?: Intl.DateTimeFormatOptions,
) => {
  if (datetime.toString() === "Invalid Date") return "";
  return new Date(datetime).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  });
};

export const formatDateTime = (
  datetime: Date | string,
  options?: Intl.DateTimeFormatOptions,
) => {
  if (datetime.toString() === "Invalid Date") return "";
  return new Date(datetime).toLocaleTimeString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
    ...options,
  });
};

export const isValidUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};
export function isSafeLinkHref(
  href: string | null | undefined,
): href is string {
  if (!href) {
    return false;
  }

  try {
    return SAFE_LINK_SCHEMES.has(new URL(href).protocol);
  } catch {
    return false;
  }
}

export const getUrlFromString = (str: string) => {
  if (isValidUrl(str)) return str;
  try {
    if (str.includes(".") && !str.includes(" ")) {
      return new URL(`https://${str}`).toString();
    }
  } catch (_) {}
  return str;
};

export const getDomainWithoutWWW = (url: string) => {
  try {
    return new URL(getUrlFromString(url)).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};
