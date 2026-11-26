import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // localStorage hydration after mount is intentional (SSR safe), so this is a warning, not an error.
  { rules: { "react-hooks/set-state-in-effect": "warn" } },
  // Vendored Template1 design system: copied verbatim, linted in its own repo.
  {
    files: ["src/components/{ui,composed,charts,effects,icons,blocks,marketing}/**", "src/hooks/**", "src/lib/utils.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unnecessary-type-constraint": "off",
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/static-components": "off",
      "react/display-name": "off",
      "react/no-unescaped-entities": "off",
      "no-var": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "_reference/**",
  ]),
]);

export default eslintConfig;
