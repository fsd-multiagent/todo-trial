// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const webDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

interface PackageJson {
  engines?: Record<string, string>;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

const pkg = JSON.parse(
  readFileSync(resolve(webDir, "package.json"), "utf8"),
) as PackageJson;

// ADR 0028 Decision: the exact dev-dependency set.
const ADR_0028_DEV_DEPENDENCIES = [
  "vite",
  "@vitejs/plugin-react",
  "typescript",
  "@types/react",
  "@types/react-dom",
  "@types/node",
  "vitest",
  "jsdom",
  "@testing-library/react",
  "@testing-library/user-event",
  "@testing-library/jest-dom",
  "@playwright/test",
  "@axe-core/playwright",
  "eslint",
  "@eslint/js",
  "typescript-eslint",
  "eslint-plugin-react-hooks",
  "prettier",
];

const EXACT_VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

// T-7: the exactness check itself, on valid values, each kind of range and the boundaries.
describe("AC-1: exact-version check", () => {
  const exact = ["19.3.1", "0.0.0", "10.17.0", "1.0.0-rc.1", "8.0.0-beta.2"];
  const notExact = [
    "^19.3.1",
    "~19.3.1",
    ">=19.0.0",
    "<20",
    "19.x",
    "19.3.x",
    "19",
    "19.3",
    "*",
    "",
    "latest",
    "19.3.1 || 20.0.0",
    "19.0.0 - 19.3.1",
    "=19.3.1",
    "v19.3.1",
    "npm:react@19.3.1",
    "file:../react",
    "github:facebook/react",
  ];
  for (const version of exact) {
    it(`AC-1: accepts exact version "${version}"`, () => {
      expect(EXACT_VERSION.test(version)).toBe(true);
    });
  }
  for (const version of notExact) {
    it(`AC-1: rejects non-exact version "${version}"`, () => {
      expect(EXACT_VERSION.test(version)).toBe(false);
    });
  }
});

describe("web/package.json", () => {
  it("AC-1: every dependency and devDependency version is exact", () => {
    const all = { ...pkg.dependencies, ...pkg.devDependencies };
    const notExact = Object.entries(all).filter(
      ([, version]) => !EXACT_VERSION.test(version),
    );
    expect(notExact).toEqual([]);
  });

  it("AC-1: runtime dependencies are exactly react and react-dom 19.x", () => {
    const deps = pkg.dependencies ?? {};
    expect(Object.keys(deps).sort()).toEqual(["react", "react-dom"]);
    expect(deps.react).toMatch(/^19\./);
    expect(deps["react-dom"]).toMatch(/^19\./);
  });

  it("AC-1: devDependencies are exactly the ADR 0028 list", () => {
    expect(Object.keys(pkg.devDependencies ?? {}).sort()).toEqual(
      [...ADR_0028_DEV_DEPENDENCIES].sort(),
    );
  });

  it("AC-1: Node 24 in engines and .nvmrc, lockfile present", () => {
    expect(pkg.engines?.node).toBe("24");
    expect(readFileSync(resolve(webDir, ".nvmrc"), "utf8").trim()).toBe("24");
    expect(existsSync(resolve(webDir, "package-lock.json"))).toBe(true);
  });

  it("AC-1: package-lock.json root entry matches package.json exactly", () => {
    const lock = JSON.parse(
      readFileSync(resolve(webDir, "package-lock.json"), "utf8"),
    ) as { lockfileVersion?: number; packages?: Record<string, PackageJson> };
    expect(lock.lockfileVersion).toBe(3);
    const root = lock.packages?.[""] ?? {};
    expect(root.dependencies).toEqual(pkg.dependencies);
    expect(root.devDependencies).toEqual(pkg.devDependencies);
    expect(root.engines).toEqual(pkg.engines);
  });

  it("AC-1: installed versions in the lockfile equal the pinned versions", () => {
    const lock = JSON.parse(
      readFileSync(resolve(webDir, "package-lock.json"), "utf8"),
    ) as { packages?: Record<string, { version?: string }> };
    const all = { ...pkg.dependencies, ...pkg.devDependencies };
    for (const [name, version] of Object.entries(all)) {
      expect(lock.packages?.[`node_modules/${name}`]?.version, name).toBe(
        version,
      );
    }
  });

  it("AC-2: the AD-12 scripts exist (test runs Vitest once, test:e2e runs Playwright)", () => {
    const scripts = pkg.scripts ?? {};
    for (const name of [
      "dev",
      "build",
      "typecheck",
      "lint",
      "format:check",
      "test",
      "test:e2e",
    ]) {
      expect(scripts[name], name).toBeTruthy();
    }
    expect(scripts.test).toBe("vitest run");
    expect(scripts["test:e2e"]).toBe("playwright test");
  });
});
