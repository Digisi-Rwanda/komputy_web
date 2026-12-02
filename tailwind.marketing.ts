// Marketing-site motion, extracted from the reference CSS (see _reference/landing.css).
export const marketingKeyframes = {
  // Hero ribbons: slow drift, transform only.
  "ribbon-drift": { "0%": { transform: "translate3d(0,0,0) rotate(0deg)" }, "100%": { transform: "translate3d(-2.5%,1.5%,0) rotate(-1.5deg)" } },
  // Hero flowing lines: a dash travels along each curve.
  "line-flow": { "0%": { strokeDashoffset: "0" }, "100%": { strokeDashoffset: "-1200" } },
  "ring-pulse": { "0%": { transform: "scale(0.92)", opacity: "0" }, "30%": { opacity: "1" }, "100%": { transform: "scale(1.12)", opacity: "0" } },
  "bar-grow": { "0%": { transform: "scaleY(0)" }, "100%": { transform: "scaleY(1)" } },
  "logo-marquee": { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
  "dot-progress": {
    "0%": {
      "transform": "scaleX(0)"
    },
    "100%": {
      "transform": "scaleX(1)"
    }
  },
  "offset-move": {
    "0%": {
      "offsetDistance": "var(--offset-start,0%)"
    },
    "100%": {
      "offsetDistance": "var(--offset-end,100%)"
    }
  },
  "pulse-in": {
    "0%": {
      "opacity": "0",
      "transform": "scale(var(--from-scale,.5))"
    },
    "50%": {
      "opacity": "1",
      "transform": "scale(var(--to-scale,1.05))"
    },
    "100%": {
      "transform": "scale(1)"
    }
  },
  "quote-card-in": {
    "0%": {
      "filter": "blur(4px)",
      "opacity": "0",
      "transform": "translateY(6px) scale(.97)"
    },
    "100%": {
      "filter": "blur(0)",
      "opacity": "1",
      "transform": "translateY(0) scale(1)"
    }
  },
  "collapsible-up": {
    "0%": {
      "height": "var(--radix-collapsible-content-height)"
    },
    "100%": {
      "opacity": "0",
      "height": "0"
    }
  },
  "fade-out": {
    "100%": {
      "opacity": "0"
    }
  },
  "popover-out": {
    "0%": {
      "opacity": "1",
      "transform": "scale(1) translateY(0)"
    },
    "100%": {
      "opacity": "0",
      "transform": "scale(.95) translateY(-10px)"
    }
  },
  "quote-card-out": {
    "0%": {
      "filter": "blur(0)",
      "opacity": "1",
      "transform": "translateY(0) scale(1)"
    },
    "100%": {
      "filter": "blur(2px)",
      "opacity": "0",
      "transform": "translateY(4px) scale(.98)"
    }
  },
  "collapsible-down": {
    "0%": {
      "opacity": "0",
      "height": "0"
    },
    "100%": {
      "height": "var(--radix-collapsible-content-height)"
    }
  },
  "popover-in": {
    "0%": {
      "opacity": "0",
      "transform": "scale(.95) translateY(-10px)"
    },
    "100%": {
      "opacity": "1",
      "transform": "scale(1) translateY(0)"
    }
  },
  "logo-flip-in": {
    "0%": {
      "filter": "blur(2px)",
      "opacity": "0",
      "transform": "scale(.96)"
    },
    "100%": {
      "filter": "blur(0)",
      "opacity": "1",
      "transform": "scale(1)"
    }
  },
  "logo-flip-out": {
    "0%": {
      "filter": "blur(0)",
      "opacity": "1",
      "transform": "scale(1)"
    },
    "60%": {
      "filter": "blur(1px)",
      "opacity": ".25",
      "transform": "scale(.98)"
    },
    "100%": {
      "filter": "blur(2px)",
      "opacity": "0",
      "transform": "scale(.96)"
    }
  },
  "fan-out": {
    "0%": {
      "transform": "translate(0) rotate(0)"
    },
    "100%": {
      "transform": "translate(var(--fan-x,0), var(--fan-y,0)) rotate(var(--fan-rotate,0deg))"
    }
  },
  "stack-tuck": {
    "0%": {
      "opacity": "1",
      "zIndex": "40",
      "transform": "translate(0) rotate(0) scale(1)"
    },
    "12%": {
      "opacity": "1",
      "zIndex": "40",
      "animationTimingFunction": "cubic-bezier(.25,.46,.45,.94)",
      "transform": "translateY(1px) rotate(0) scale(.95)"
    },
    "30%": {
      "opacity": "0",
      "zIndex": "40",
      "transform": "translateY(2px) rotate(0) scale(.94)",
      "boxShadow": "0 9px 13px #0000"
    },
    "31%": {
      "opacity": "0",
      "zIndex": "var(--stack-z,0)",
      "transform": "translateY(2px) rotate(0) scale(.94)",
      "boxShadow": "0 9px 13px #0000"
    },
    "32%": {
      "opacity": "1",
      "zIndex": "var(--stack-z,0)",
      "animationTimingFunction": "cubic-bezier(.33,1,.68,1)",
      "transform": "translateY(2px) rotate(0) scale(.94)",
      "boxShadow": "0 9px 13px #0000"
    },
    "100%": {
      "transform": "translate(var(--fan-x,0), var(--fan-y,0)) rotate(var(--fan-rotate,0deg)) scale(1)",
      "opacity": "1",
      "zIndex": "var(--stack-z,0)"
    }
  }
} as const;

export const marketingAnimation = {
  "ribbon-drift": "var(--drift-duration,26s) ease-in-out infinite alternate ribbon-drift",
  "line-flow": "var(--flow-duration,8s) linear infinite line-flow",
  "ring-pulse": "8s ease-out infinite ring-pulse",
  "bar-grow": "700ms cubic-bezier(0.22,1,0.36,1) both bar-grow",
  "logo-marquee": "45s linear infinite logo-marquee",
  "dot-progress": "2s linear forwards dot-progress",
  "offset-move": "10s linear infinite offset-move",
  "pulse-in": ".5s ease-in-out pulse-in",
  "quote-card-in": ".26s cubic-bezier(.23,1,.32,1) both quote-card-in",
  "quote-card-out": ".18s cubic-bezier(.215,.61,.355,1) both quote-card-out",
  "logo-flip-in": ".28s ease-out both logo-flip-in",
  "logo-flip-out": ".18s ease-out both logo-flip-out",
  "fan-out": "1s cubic-bezier(.16,1,.3,1) 1s backwards fan-out",
  "stack-tuck": ".6s cubic-bezier(.16,1,.3,1) backwards stack-tuck",
  "fade-out": ".3s fade-out",
  "popover-in": ".15s popover-in",
  "popover-out": ".15s popover-out",
  "collapsible-down": ".15s ease-out collapsible-down",
  "collapsible-up": ".15s ease-out collapsible-up"
} as const;
