import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals"),
  {
    ignores: [".next/**", ".open-next/**", "out/**", "build/**", "next-env.d.ts", "studio/**"],
  },
  {
    // Satori templates render to SVG/PNG, never to the DOM: plain <img> with
    // data-URI art is required (next/image cannot run in the exporter).
    files: ["lib/social/**/*.tsx"],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
];

export default eslintConfig;
