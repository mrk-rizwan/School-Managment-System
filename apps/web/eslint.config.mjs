import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// The design guard (asms-polaris-ui rules 2 and 3): every colour and shadow comes from the tokens
// in app/globals.css, and there is one of each primitive, in components/ui, on Base UI.
const RAW_COLOUR = "/#[0-9A-Fa-f]{3,8}\\b|(rgba?|hsla?|oklch)\\(|-\\[(#|rgb|hsl|oklch)|shadow-\\[/";
const rawColour = (where) => ({
  selector: `${where} Literal[value=${RAW_COLOUR}], ${where} TemplateElement[value.raw=${RAW_COLOUR}]`,
  message: "Use a token from app/globals.css, not a raw colour or shadow (asms-polaris-ui rule 2).",
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.tsx", "components/**/*.tsx", "lib/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        rawColour("JSXAttribute[name.name=/^(className|style|fill|stroke|stopColor|color)$/]"),
        rawColour("CallExpression[callee.name=/^(cn|cva)$/]"),
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@radix-ui/*", "@mui/*", "@headlessui/*", "@chakra-ui/*", "antd", "chart.js", "recharts", "@nivo/*"],
              message: "One of each primitive: build it once in components/ui on Base UI (asms-polaris-ui rule 3).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["app/**/*.tsx", "components/**/*.tsx", "lib/**/*.tsx"],
    ignores: ["components/ui/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        rawColour("JSXAttribute[name.name=/^(className|style|fill|stroke|stopColor|color)$/]"),
        rawColour("CallExpression[callee.name=/^(cn|cva)$/]"),
        {
          selector:
            "FunctionDeclaration[id.name=/^(Button|Card|Badge|Table|Dialog|Sheet|Input|Textarea|Alert|Tabs)$/], VariableDeclarator[id.name=/^(Button|Card|Badge|Table|Dialog|Sheet|Input|Textarea|Alert|Tabs)$/]",
          message: "A second primitive is a defect: use the one in components/ui (asms-polaris-ui rule 3).",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
