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
