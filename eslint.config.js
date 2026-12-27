import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const RESTRICTED_SYNTAX = [
  {
    selector: "FunctionDeclaration",
    message: "Use an arrow function.",
  },
  {
    selector: ":not(MethodDefinition) > FunctionExpression",
    message: "Use an arrow function.",
  },
  {
    selector:
      "ImportDeclaration[source.value='react'] :matches(ImportDefaultSpecifier, ImportNamespaceSpecifier)",
    message: 'Import what you need by name from "react".',
  },
  {
    selector: "TSQualifiedName[left.name='React']",
    message: 'Import the type by name from "react".',
  },
  {
    selector: "MemberExpression[object.name='React']",
    message: 'Import what you need by name from "react".',
  },
];

const NO_RELATIVE_IMPORTS = {
  regex: "^\\.{1,2}(/|$)",
  message: "Import through @/ instead.",
};

const PURE = "The machine is pure: no React, DOM, timers or I/O.";

export default defineConfig(
  globalIgnores(["dist", "compiler", "private"]),
  { linterOptions: { noInlineConfig: true } },
  js.configs.recommended,
  {
    rules: {
      curly: ["error", "all"],
      "padding-line-between-statements": [
        "error",
        {
          blankLine: "always",
          prev: "*",
          next: ["return", "continue", "break"],
        },
      ],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.strict,
    ],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      // Every component has a props interface, even one without props.
      "@typescript-eslint/no-empty-object-type": [
        "error",
        { allowInterfaces: "always" },
      ],
      // A tab panel that scrolls must take focus, so the arrow keys scroll it.
      "jsx-a11y/no-noninteractive-tabindex": [
        "error",
        { tags: [], roles: ["tabpanel"] },
      ],
      "no-restricted-syntax": ["error", ...RESTRICTED_SYNTAX],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...RESTRICTED_SYNTAX,
        {
          selector: "ExportDefaultDeclaration",
          message: "Use a named export.",
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/index.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [NO_RELATIVE_IMPORTS] }],
    },
  },
  {
    files: ["src/utils/machine/**/*.ts"],
    ignores: ["src/utils/machine/index.ts", "**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            NO_RELATIVE_IMPORTS,
            {
              regex:
                "^(react|zustand|motion|@/(components|stores|hooks|contexts|providers|utils(?!/machine/)))",
              message: PURE,
            },
          ],
        },
      ],
      "no-restricted-globals": [
        "error",
        ...[
          "window",
          "document",
          "localStorage",
          "fetch",
          "setTimeout",
          "setInterval",
          "requestAnimationFrame",
        ].map((name) => ({ name, message: PURE })),
      ],
    },
  },
);
