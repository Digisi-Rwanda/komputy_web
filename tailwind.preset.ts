import containerQueries from "@tailwindcss/container-queries";
import forms from "@tailwindcss/forms";
import typography from "@tailwindcss/typography";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const scrollbarHide = require("tailwind-scrollbar-hide");
import type { Config } from "tailwindcss";
import radix from "tailwindcss-radix";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      screens: {
        xs: "420px",
      },
      typography: {
        DEFAULT: {
          css: {
            "blockquote p:first-of-type::before": { content: "none" },
            "blockquote p:first-of-type::after": { content: "none" },
            "code::before": { content: '""' },
            "code::after": { content: '""' },
          },
        },
      },
      fontFamily: {
        display: ["var(--font-satoshi)", "system-ui", "sans-serif"],
        default: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: [
          "var(--font-geist-mono, ui-monospace)",
          "ui-monospace",
          "monospace",
        ],
      },
      fontSize: {
        "2xs": [
          "0.625rem",
          {
            lineHeight: "0.875rem",
          },
        ],
      },
      animation: {
        // Modal
        "scale-in": "scale-in 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        "fade-in": "fade-in 0.2s ease-out forwards",
        "fade-in-blur": "fade-in-blur 0.5s ease-out forwards",
        "scale-in-fade": "scale-in-fade 0.2s ease-out forwards",
        // Popover, Tooltip
        "slide-up-fade": "slide-up-fade 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-right-fade":
          "slide-right-fade 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-down-fade": "slide-down-fade 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-left-fade": "slide-left-fade 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        // Sheet
        "slide-in-from-right": "slide-in-from-right 0.2s ease",
        "slide-out-to-right": "slide-out-to-right 0.2s ease",
        // Navigation menu
        "enter-from-right": "enter-from-right 0.15s ease",
        "enter-from-left": "enter-from-left 0.15s ease",
        "exit-to-right": "exit-to-right 0.15s ease",
        "exit-to-left": "exit-to-left 0.15s ease",
        "scale-in-content": "scale-in-content 0.2s ease",
        "scale-out-content": "scale-out-content 0.2s ease",
        // Accordion
        "accordion-down": "accordion-down 300ms cubic-bezier(0.87, 0, 0.13, 1)",
        "accordion-up": "accordion-up 300ms cubic-bezier(0.87, 0, 0.13, 1)",
        // Custom wiggle animation
        wiggle: "wiggle 0.75s infinite",
        // Custom spinner animation (for loading-spinner)
        spinner: "spinner 1.2s linear infinite",
        // Custom blink animation (for loading-dots)
        blink: "blink 1.4s infinite both",
        // Custom pulse animation
        pulse: "pulse 1s linear infinite alternate",
        // Aurora background (drift + breathe on separate cycles so it never visibly loops)
        aurora:
          "aurora-drift 20s ease-in-out infinite alternate, aurora-breathe 9s ease-in-out infinite alternate",
        "aurora-reverse":
          "aurora-drift 26s ease-in-out infinite alternate-reverse, aurora-breathe 12s ease-in-out infinite alternate-reverse",
      },
      keyframes: {
        // Modal
        "scale-in": {
          "0%": { transform: "scale(var(--from-scale,0.95))" },
          "100%": { transform: "scale(var(--to-scale,1))" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "fade-in-blur": {
          "0%": { opacity: "0", filter: "blur(4px)" },
          "50%": { opacity: "0.5", filter: "blur(0px)" },
          "100%": { opacity: "1", filter: "blur(0px)" },
        },
        "scale-in-fade": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        // Popover, Tooltip
        "slide-up-fade": {
          "0%": { opacity: "0", transform: "translateY(var(--offset, 2px))" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-right-fade": {
          "0%": { opacity: "0", transform: "translateX(var(--offset, -2px))" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "slide-down-fade": {
          "0%": { opacity: "0", transform: "translateY(var(--offset, -2px))" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-left-fade": {
          "0%": { opacity: "0", transform: "translateX(var(--offset, 2px))" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        // Sheet
        "slide-in-from-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "slide-out-to-right": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(100%)" },
        },
        // Navigation menu
        "enter-from-right": {
          "0%": { transform: "translateX(200px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "enter-from-left": {
          "0%": { transform: "translateX(-200px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "exit-to-right": {
          "0%": { transform: "translateX(0)", opacity: "1" },
          "100%": { transform: "translateX(200px)", opacity: "0" },
        },
        "exit-to-left": {
          "0%": { transform: "translateX(0)", opacity: "1" },
          "100%": { transform: "translateX(-200px)", opacity: "0" },
        },
        "scale-in-content": {
          "0%": { transform: "rotateX(-30deg) scale(0.9)", opacity: "0" },
          "100%": { transform: "rotateX(0deg) scale(1)", opacity: "1" },
        },
        "scale-out-content": {
          "0%": { transform: "rotateX(0deg) scale(1)", opacity: "1" },
          "100%": { transform: "rotateX(-10deg) scale(0.95)", opacity: "0" },
        },
        // Accordion
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        // Custom wiggle animation
        wiggle: {
          "0%, 100%": {
            transform: "translateX(0%)",
            transformOrigin: "50% 50%",
          },
          "15%": { transform: "translateX(-4px) rotate(-4deg)" },
          "30%": { transform: "translateX(6px) rotate(4deg)" },
          "45%": { transform: "translateX(-6px) rotate(-2.4deg)" },
          "60%": { transform: "translateX(2px) rotate(1.6deg)" },
          "75%": { transform: "translateX(-1px) rotate(-0.8deg)" },
        },
        // Custom spinner animation (for loading-spinner)
        spinner: {
          "0%": {
            opacity: "1",
          },
          "100%": {
            opacity: "0",
          },
        },
        // Custom blink animation (for loading-dots)
        blink: {
          "0%": {
            opacity: "0.2",
          },
          "20%": {
            opacity: "1",
          },
          "100%": {
            opacity: "0.2",
          },
        },
        // Custom pulse animation
        pulse: {
          from: {
            opacity: "0",
          },
          to: {
            opacity: "1",
          },
        },
        // Aurora background
        "aurora-drift": {
          from: { translate: "-6% 0" },
          to: { translate: "6% 0" },
        },
        "aurora-breathe": {
          from: { scale: "1 1" },
          to: { scale: "1 1.25" },
        },
      },
      colors: {
        brown: {
          50: "#fdf8f6",
          100: "#f2e8e5",
          200: "#eaddd7",
          300: "#e0cec7",
          400: "#d2bab0",
          500: "#bfa094",
          600: "#a18072",
          700: "#977669",
          800: "#846358",
          900: "#43302b",
        },

        // Komputy light theme: neutral is a navy tinted grey scale (900 = Komputy Navy), white is the ice ground,
        // black is Komputy Navy (dark buttons and bands), violet/purple accents are Komputy teal.
        // `pure-white` for true white, `scrim` for dialog backdrops.
        neutral: { 50: "#EAF3F8", 100: "#DFECF3", 150: "#D5E5EE", 200: "#C9DAE6", 300: "#A9BFD0", 400: "#7F96AB", 500: "#5C7690", 600: "#46607A", 700: "#2E4A66", 800: "#1A3A5C", 900: "#0B2D4D", 950: "#082440" },
        gray: { 50: "#EAF3F8", 100: "#DFECF3", 150: "#D5E5EE", 200: "#C9DAE6", 300: "#A9BFD0", 400: "#7F96AB", 500: "#5C7690", 600: "#46607A", 700: "#2E4A66", 800: "#1A3A5C", 900: "#0B2D4D", 950: "#082440" },
        white: "#F2F8FB",
        black: "#0B2D4D",
        "pure-white": "#FFFFFF",
        scrim: "#061A2E",
        navy: { 50: "#F3F7FA", 100: "#E4ECF2", 200: "#C9D6E2", 300: "#9DB0C2", 400: "#6B8299", 500: "#46607A", 600: "#24527D", 700: "#1A4670", 800: "#123B60", 850: "#0F3557", 900: "#0B2D4D", 950: "#082440", 975: "#061A2E" },
        mint: { 50: "#F4FAF9", 100: "#E6F7F5", 200: "#D5E6E4", 250: "#D3EAE6", 300: "#B9D3D0", 400: "#A7CDC8" },
        brand: { 50: "#F0FDFA", 100: "#CCFBF1", 200: "#99F6E4", 300: "#5EEAD4", 400: "#2DD4BF", 500: "#14B8A6", 600: "#0D9488", 700: "#0F766E", 800: "#115E59", 900: "#134E4A", 950: "#042F2E", DEFAULT: "#0D9488" },
        violet: { 50: "#F0FDFA", 100: "#CCFBF1", 200: "#99F6E4", 300: "#5EEAD4", 400: "#2DD4BF", 500: "#14B8A6", 600: "#0D9488", 700: "#0F766E", 800: "#115E59", 900: "#134E4A", 950: "#042F2E" },
        purple: { 50: "#F0FDFA", 100: "#CCFBF1", 200: "#99F6E4", 300: "#5EEAD4", 400: "#2DD4BF", 500: "#14B8A6", 600: "#0D9488", 700: "#0F766E", 800: "#115E59", 900: "#134E4A", 950: "#042F2E" },
        indigo: { 50: "#F0FDFA", 100: "#CCFBF1", 200: "#99F6E4", 300: "#5EEAD4", 400: "#2DD4BF", 500: "#14B8A6", 600: "#0D9488", 700: "#0F766E", 800: "#115E59", 900: "#134E4A", 950: "#042F2E" },

        // Light/dark mode colors

        "bg-emphasis": "rgb(var(--bg-emphasis, 229 229 229) / <alpha-value>)",
        "bg-default": "rgb(var(--bg-default, 255 255 255) / <alpha-value>)",
        "bg-subtle": "rgb(var(--bg-subtle, 245 245 245) / <alpha-value>)",
        "bg-muted": "rgb(var(--bg-muted, 250 250 250) / <alpha-value>)",
        "bg-inverted": "rgb(var(--bg-inverted, 23 23 23) / <alpha-value>)",

        "bg-info": "rgb(var(--bg-info, 219 234 254) / <alpha-value>)",
        "bg-success": "rgb(var(--bg-success, 220 252 231) / <alpha-value>)",
        "bg-attention": "rgb(var(--bg-attention, 255 237 213) / <alpha-value>)",
        "bg-warning": "rgb(var(--bg-warning, 254 249 195) / <alpha-value>)",
        "bg-error": "rgb(var(--bg-error, 254 226 226) / <alpha-value>)",

        "border-emphasis":
          "rgb(var(--border-emphasis, 163 163 163) / <alpha-value>)",
        "border-default":
          "rgb(var(--border-default, 212 212 212) / <alpha-value>)",
        "border-muted": "rgb(var(--border-muted, 245 245 245) / <alpha-value>)",
        "border-subtle":
          "rgb(var(--border-subtle, 229 229 229) / <alpha-value>)",

        "content-inverted":
          "rgb(var(--content-inverted, 255 255 255) / <alpha-value>)",
        "content-muted":
          "rgb(var(--content-muted, 163 163 163) / <alpha-value>)",
        "content-subtle":
          "rgb(var(--content-subtle, 115 115 115) / <alpha-value>)",
        "content-default":
          "rgb(var(--content-default, 64 64 64) / <alpha-value>)",
        "content-emphasis":
          "rgb(var(--content-emphasis, 23 23 23) / <alpha-value>)",

        "content-info": "rgb(var(--content-info, 37 99 235) / <alpha-value>)",
        "content-success":
          "rgb(var(--content-success, 22 163 74) / <alpha-value>)",
        "content-attention":
          "rgb(var(--content-attention, 234 88 12) / <alpha-value>)",
        "content-warning":
          "rgb(var(--content-warning, 202 138 4) / <alpha-value>)",
        "content-error": "rgb(var(--content-error, 220 38 38) / <alpha-value>)",
      },
      dropShadow: {
        "card-hover": ["0 2px 4px #222A350d"],
      },
      // App surfaces (same language as the site): long, soft, navy tinted. The only shadows the app should use.
      boxShadow: {
        card: "0 1px 2px rgba(11,45,77,0.04), 0 12px 32px -20px rgba(11,45,77,0.22)",
        "card-hover": "0 2px 4px rgba(11,45,77,0.05), 0 22px 44px -22px rgba(11,45,77,0.32)",
        pop: "0 2px 6px rgba(11,45,77,0.06), 0 24px 48px -16px rgba(11,45,77,0.28)",
        overlay: "0 4px 12px rgba(11,45,77,0.08), 0 40px 80px -24px rgba(11,45,77,0.42)",
      },
    },
  },
  plugins: [
    forms,
    typography,
    scrollbarHide,
    radix,
    // TODO: Remove the container queries plugin when we upgrade to Tailwind v4
    containerQueries,
  ],
};

export default config;
