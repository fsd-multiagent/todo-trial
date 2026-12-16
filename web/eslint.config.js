// ESLint flat config (ADR 0028). Enforces the architecture bans in web/src/:
// AD-1 layer directions and "only storage/ names localStorage", AD-7 no markup sinks,
// AD-8 no outbound network code, and no console.* (C-9, NFR-5.AC-2).
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

const SRC = ["src/**/*.{ts,tsx}"];

// AD-8: outbound network APIs, banned however they are reached (bare, window.x, globalThis.x).
const NETWORK_NAMES = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource"];
const networkSyntax = NETWORK_NAMES.map((name) => ({
  selector: `Identifier[name='${name}']`,
  message: `${name} is banned in web/src: the app makes no network requests (AD-8).`,
}));

// AD-7: titles are text, never markup.
const markupSyntax = [
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message: "dangerouslySetInnerHTML is banned (AD-7).",
  },
  {
    selector: "Property[key.name='dangerouslySetInnerHTML']",
    message: "dangerouslySetInnerHTML is banned (AD-7).",
  },
  {
    selector:
      "MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML)$/]",
    message: "innerHTML, outerHTML and insertAdjacentHTML are banned (AD-7).",
  },
];

// Computed string access such as window["fetch"] or el["innerHTML"].
networkSyntax.push({
  selector: `MemberExpression[computed=true][property.value=/^(${NETWORK_NAMES.join("|")}|sendBeacon)$/]`,
  message: "Network APIs are banned in web/src (AD-8).",
});
markupSyntax.push({
  selector:
    "MemberExpression[computed=true][property.value=/^(innerHTML|outerHTML|insertAdjacentHTML|write|writeln|cookie)$/]",
  message: "Markup sinks and cookies are banned (AD-7).",
});
// document.write/.writeln/.cookie reached through an alias such as window.document,
// globalThis.document or self["document"]: no-restricted-properties only matches the
// bare identifier `document`, so these selectors cover the member-expression forms.
const DOCUMENT_SINKS = "/^(write|writeln|cookie)$/";
markupSyntax.push(
  {
    selector: `MemberExpression[property.name=${DOCUMENT_SINKS}][object.type='MemberExpression'][object.property.name='document'][object.computed=false]`,
    message:
      "document.write, document.writeln and document.cookie are banned (AD-7, AD-4).",
  },
  {
    selector: `MemberExpression[property.name=${DOCUMENT_SINKS}][object.type='MemberExpression'][object.property.value='document']`,
    message:
      "document.write, document.writeln and document.cookie are banned (AD-7, AD-4).",
  },
);

// AD-1: only web/src/storage/ names localStorage.
const localStorageSyntax = [
  {
    selector: "Identifier[name='localStorage']",
    message: "Only web/src/storage/ may use localStorage (AD-1).",
  },
  {
    selector: "MemberExpression[computed=true][property.value='localStorage']",
    message: "Only web/src/storage/ may use localStorage (AD-1).",
  },
];

const restrictedProperties = [
  {
    object: "navigator",
    property: "sendBeacon",
    message: "navigator.sendBeacon is banned (AD-8).",
  },
  {
    property: "sendBeacon",
    message: "sendBeacon is banned (AD-8).",
  },
  {
    object: "document",
    property: "write",
    message: "document.write is banned (AD-7).",
  },
  {
    object: "document",
    property: "writeln",
    message: "document.writeln is banned (AD-7).",
  },
  {
    object: "document",
    property: "cookie",
    message: "Cookies are not used (conventions, AD-4).",
  },
];

const restrictedGlobals = [
  ...NETWORK_NAMES.map((name) => ({
    name,
    message: `${name} is banned in web/src (AD-8).`,
  })),
  { name: "eval", message: "eval is banned (AD-7)." },
];

// AD-1: domain/ is pure (no DOM, window, clock or storage).
const domainGlobals = [
  ...restrictedGlobals,
  { name: "window", message: "domain/ is pure: no window (AD-1)." },
  { name: "document", message: "domain/ is pure: no document (AD-1)." },
  { name: "Date", message: "domain/ is pure: no Date (AD-1)." },
];
const domainProperties = [
  ...restrictedProperties,
  {
    object: "Math",
    property: "random",
    message: "domain/ is pure: no randomness (AD-1).",
  },
];

// AD-1 import directions. Patterns match bare and relative specifiers.
const layer = (name) => ({
  regex: `(^|/)${name}(/|$)`,
  message: `This layer may not import ${name}/ (AD-1).`,
});
const reactImports = {
  regex: "^react(-dom)?(/|$)",
  message: "This layer may not import React (AD-1).",
};

const importRules = (...patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

export default tseslint.config(
  {
    ignores: [
      "dist/",
      "node_modules/",
      "test-results/",
      "playwright-report/",
      "blob-report/",
      "playwright/.cache/",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    ...reactHooks.configs.flat.recommended,
  },
  {
    files: ["*.config.{js,ts}"],
    languageOptions: {
      globals: { process: "readonly", URL: "readonly" },
    },
  },
  {
    files: SRC,
    languageOptions: {
      globals: {
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
      },
    },
    rules: {
      "no-console": "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-restricted-globals": ["error", ...restrictedGlobals],
      "no-restricted-properties": ["error", ...restrictedProperties],
      "no-restricted-syntax": [
        "error",
        ...networkSyntax,
        ...markupSyntax,
        ...localStorageSyntax,
      ],
    },
  },
  {
    files: ["src/storage/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": ["error", ...networkSyntax, ...markupSyntax],
      ...importRules(layer("state"), layer("ui"), reactImports),
    },
  },
  {
    files: ["src/domain/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-globals": ["error", ...domainGlobals],
      "no-restricted-properties": ["error", ...domainProperties],
      ...importRules(
        layer("ui"),
        layer("state"),
        layer("storage"),
        reactImports,
      ),
    },
  },
  {
    files: ["src/state/**/*.{ts,tsx}"],
    rules: importRules(layer("ui")),
  },
  {
    files: ["src/ui/**/*.{ts,tsx}"],
    rules: importRules(layer("storage")),
  },
  {
    files: ["src/main.tsx"],
    rules: importRules(layer("domain"), layer("state"), layer("storage")),
  },
);
