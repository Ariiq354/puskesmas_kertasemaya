import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["typescript", "react", "nextjs", "import", "unicorn", "jsx-a11y"],
  categories: {
    correctness: "error",
    suspicious: "warn",
  },
  env: {
    browser: true,
    es2024: true,
    node: true,
  },
  settings: {
    next: {
      rootDir: ".",
    },
  },
  ignorePatterns: [".next/**", "node_modules/**", "out/**", "build/**", "next-env.d.ts"],
  rules: {
    "react/react-in-jsx-scope": "off",
    "react/iframe-missing-sandbox": "off",
    "import/no-unassigned-import": ["warn", { allow: ["**/*.css"] }],
  },
  overrides: [
    {
      files: ["components/ui/**"],
      rules: {
        "jsx-a11y/label-has-associated-control": "off",
        "jsx-a11y/prefer-tag-over-role": "off",
        "react/set-state-in-effect": "off",
        "no-shadow": "off",
      },
    },
  ],
});
