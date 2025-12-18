const { resolve } = require("node:path");

const project = resolve(process.cwd(), "tsconfig.json");

/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: [
    "eslint-config-turbo",
    "eslint-config-next",
    "plugin:@typescript-eslint/recommended",
    "prettier",
  ],
  globals: {
    React: true,
    JSX: true,
  },
  env: {
    node: true,
  },
  plugins: ["only-warn", "@typescript-eslint"],
  settings: {
    react: { version: "detect" },
    "import/resolver": {
      typescript: {
        project,
      },
    },
  },
  ignorePatterns: [
    // Ignore dotfiles
    ".*.js",
    "node_modules/",
  ],
  overrides: [
    {
      files: ["*.ts", "*.tsx"],
      parser: "@typescript-eslint/parser",
      parserOptions: {
        project,
        tsconfigRootDir: process.cwd(),
      },
      rules: {
        quotes: [
          "warn",
          "double",
          { avoidEscape: true, allowTemplateLiterals: true },
        ],
      },
    },
  ],
};
