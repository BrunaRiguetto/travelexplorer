// ESLint configuration (flat config) for TravelExplorer
import js from "@eslint/js";
import globals from "globals";

export default [
  // Don't lint build output or dependencies
  { ignores: ["dist/", "node_modules/"] },

  // ESLint's recommended rules
  js.configs.recommended,

  {
    files: ["src/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser },
    },
    rules: {
      "no-unused-vars": "error",
      "no-console": ["warn", { allow: ["error", "warn"] }],
      eqeqeq: "error",
      "prefer-const": "error",
    },
  },
];