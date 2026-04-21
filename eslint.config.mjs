import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";
import prettierPlugin from "eslint-plugin-prettier";
import { defineConfig } from "eslint/config";

const eslintConfig = defineConfig([
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "dist/**",
      ".git/**",
      "coverage/**",
      "*.log",
      ".DS_Store",
      ".idea/**",
      "public/**",
      "next-env.d.ts",
    ],
  },
  ...nextVitals,
  ...nextTs,
  {
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      "prettier/prettier": [
        "error",
        {
          singleQuote: true,
          semi: true,
          trailingComma: "es5",
          printWidth: 100,
          tabWidth: 2,
          useTabs: false,
          arrowParens: "always",
        },
      ],
      // Disable rules that conflict with Prettier
      "indent": "off",
      "quotes": "off",
      "semi": "off",
      "comma-dangle": "off",
      "arrow-parens": "off",
      "no-trailing-spaces": "off",
    },
  },
  prettier,
]);

export default eslintConfig;
