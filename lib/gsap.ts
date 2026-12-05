"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
// Brik's hero curve cubic-bezier(.87,0,.13,1) ≈ expo.inOut; follow-up curve (.22,1,.36,1) ≈ expo.out
export const EASE_RISE = "expo.inOut";
export const EASE_OUT = "expo.out";
export const REDUCED = "(prefers-reduced-motion: reduce)";
export { gsap, ScrollTrigger, SplitText, useGSAP };
