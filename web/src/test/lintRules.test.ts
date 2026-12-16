// @vitest-environment node
// AC-4: proves the ESLint bans on in-memory snippets at virtual paths under src/,
// so no violating file is ever committed.
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const webDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const eslint = new ESLint({ cwd: webDir });

async function errorRules(code: string, filePath: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  // A parse error must never count as a ban firing.
  expect(result.messages.filter((message) => message.fatal)).toEqual([]);
  return result.messages
    .filter((message) => message.severity === 2)
    .map((message) => message.ruleId ?? "fatal");
}

const bans: Array<[string, string]> = [
  ["fetch", "export const r = fetch('/x');"],
  ["window.fetch", "export const r = window.fetch('/x');"],
  ["XMLHttpRequest", "export const r = new XMLHttpRequest();"],
  ["WebSocket", "export const r = new WebSocket('ws://127.0.0.1');"],
  ["EventSource", "export const r = new EventSource('/x');"],
  ["navigator.sendBeacon", "export const r = navigator.sendBeacon('/x');"],
  [
    "dangerouslySetInnerHTML",
    "export const r = <div dangerouslySetInnerHTML={{ __html: 'x' }} />;",
  ],
  [".innerHTML", "document.body.innerHTML = 'x';"],
  [".outerHTML", "document.body.outerHTML = 'x';"],
  [
    ".insertAdjacentHTML",
    "document.body.insertAdjacentHTML('beforeend', 'x');",
  ],
  ["document.write", "document.write('x');"],
  ["eval", "export const r = eval('1');"],
  ["console.*", "console.log('x');"],
  ["document.cookie", "export const r = document.cookie;"],
  ["localStorage outside storage/", "export const r = localStorage.length;"],
  [
    "window.localStorage outside storage/",
    "export const r = window.localStorage.length;",
  ],
];

bans.push(
  ["window['fetch']", "export const r = window['fetch']('/x');"],
  ["el['innerHTML']", "document.body['innerHTML'] = 'x';"],
  ["window['localStorage']", "export const r = window['localStorage'];"],
  // Global aliases of the same APIs (NFR-4.AC-3, NFR-5.AC-2).
  ["globalThis.fetch", "export const r = globalThis.fetch('/x');"],
  ["self.fetch", "export const r = self.fetch('/x');"],
  ["new window.WebSocket", "export const r = new window.WebSocket('ws://x');"],
  [
    "new window.XMLHttpRequest",
    "export const r = new window.XMLHttpRequest();",
  ],
  ["globalThis.localStorage", "export const r = globalThis.localStorage;"],
  ["window.eval", "export const r = window.eval('1');"],
  ["console.error", "console.error('x');"],
  ["window.document.cookie", "export const r = window.document.cookie;"],
  ["window.document.write", "window.document.write('x');"],
  ["globalThis.document.writeln", "globalThis.document.writeln('x');"],
  ["self['document'].cookie", "export const r = self['document'].cookie;"],
  ["window.document['cookie']", "export const r = window.document['cookie'];"],
  ["globalThis.document?.write", "globalThis.document?.write('x');"],
  ["window.document.cookie assignment", "window.document.cookie = 'a=b';"],
);

const BAN_RULES = new Set([
  "no-restricted-syntax",
  "no-restricted-globals",
  "no-restricted-properties",
  "no-console",
  "no-eval",
]);
const banFired = (rules: string[]) => rules.some((rule) => BAN_RULES.has(rule));

describe("eslint.config.js bans", () => {
  for (const [name, code] of bans) {
    it(`AC-4: ${name} in src/ui/ fails lint`, async () => {
      expect(banFired(await errorRules(code, "src/ui/x.tsx"))).toBe(true);
    });
  }

  const domainImpure: Array<[string, string]> = [
    ["Date", "export const r = Date.now();"],
    ["Math.random", "export const r = Math.random();"],
    ["window", "export const r = window.name;"],
    ["document", "export const r = document.title;"],
  ];
  for (const [name, code] of domainImpure) {
    it(`AC-4: ${name} in src/domain/ fails lint (AD-1 purity)`, async () => {
      expect(banFired(await errorRules(code, "src/domain/x.ts"))).toBe(true);
    });
  }

  it("AC-4: the bans also apply in src/storage/", async () => {
    expect(
      await errorRules("export const r = fetch('/x');", "src/storage/x.ts"),
    ).not.toEqual([]);
    expect(
      await errorRules("console.log('x');", "src/storage/x.ts"),
    ).not.toEqual([]);
  });

  it("AC-4: storage/ may name localStorage", async () => {
    const code = [
      "export function read(): string | null {",
      "  return window.localStorage.getItem('todo-trial.tasks.v1') ?? localStorage.getItem('k');",
      "}",
    ].join("\n");
    expect(await errorRules(code, "src/storage/taskStorage.ts")).toEqual([]);
  });

  it("AC-4: .write on a non-document object in src/ui/ is allowed", async () => {
    const code = [
      "const stream = { write: (s: string) => s };",
      "export const r = stream.write('x');",
    ].join("\n");
    expect(await errorRules(code, "src/ui/x.ts")).toEqual([]);
  });

  it("AC-4: a clean ui/ component passes", async () => {
    const code = "export const r = <p>Todo Trial</p>;";
    expect(await errorRules(code, "src/ui/x.tsx")).toEqual([]);
  });
});

const layerBreaks: Array<[string, string, string]> = [
  ["domain/ imports react", "src/domain/x.ts", "import 'react';"],
  [
    "domain/ imports react-dom",
    "src/domain/x.ts",
    "import 'react-dom/client';",
  ],
  ["domain/ imports ui/", "src/domain/x.ts", "import '../ui/App.tsx';"],
  [
    "domain/ imports state/",
    "src/domain/x.ts",
    "import '../state/useTasks.ts';",
  ],
  [
    "domain/ imports storage/",
    "src/domain/x.ts",
    "import '../storage/taskStorage.ts';",
  ],
  [
    "ui/ imports storage/",
    "src/ui/x.tsx",
    "import '../storage/taskStorage.ts';",
  ],
  [
    "storage/ imports state/",
    "src/storage/x.ts",
    "import '../state/useTasks.ts';",
  ],
  ["storage/ imports ui/", "src/storage/x.ts", "import '../ui/App.tsx';"],
  ["state/ imports ui/", "src/state/x.ts", "import '../ui/App.tsx';"],
  ["main.tsx imports state/", "src/main.tsx", "import './state/useTasks.ts';"],
  ["main.tsx imports domain/", "src/main.tsx", "import './domain/task.ts';"],
  [
    "main.tsx imports storage/",
    "src/main.tsx",
    "import './storage/taskStorage.ts';",
  ],
];

describe("eslint.config.js AD-1 layer directions", () => {
  for (const [name, filePath, code] of layerBreaks) {
    it(`AC-4: ${name} fails lint`, async () => {
      expect(await errorRules(code, filePath)).toContain(
        "no-restricted-imports",
      );
    });
  }

  const allowed: Array<[string, string, string]> = [
    [
      "ui/ imports state/ and domain/",
      "src/ui/x.tsx",
      "import '../state/useTasks.ts';\nimport '../domain/task.ts';",
    ],
    [
      "state/ imports storage/ and domain/",
      "src/state/x.ts",
      "import '../storage/taskStorage.ts';\nimport '../domain/task.ts';",
    ],
    [
      "storage/ imports domain/",
      "src/storage/x.ts",
      "import '../domain/task.ts';",
    ],
  ];
  for (const [name, filePath, code] of allowed) {
    it(`AC-4: ${name} is allowed`, async () => {
      expect(await errorRules(code, filePath)).toEqual([]);
    });
  }
});
