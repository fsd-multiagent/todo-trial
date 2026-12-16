// @vitest-environment node
// AC-2 (AD-12, NFR-7.AC-3): build, typecheck, lint and format:check exit 0 on the committed tree.
// Each tool runs as `node <bin>` without a shell, like the orchestrator gates (T-8).
// `test` is not re-run here: this file is itself running inside `npm run test`.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

const webDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = mkdtempSync(join(tmpdir(), "todo-trial-build-"));

afterAll(() => {
  rmSync(outDir, { recursive: true, force: true });
});

function run(bin: string, args: string[]) {
  const binPath = resolve(webDir, "node_modules", bin);
  expect(existsSync(binPath), binPath).toBe(true);
  const result = spawnSync(process.execPath, [binPath, ...args], {
    cwd: webDir,
    encoding: "utf8",
    shell: false,
    timeout: 120_000,
    env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" },
  });
  return {
    status: result.status,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`.slice(-4000),
  };
}

describe("AD-12 npm scripts on the committed tree", () => {
  it(
    "AC-2: build (vite build) exits 0 and emits index.html",
    { timeout: 180_000 },
    () => {
      const { status, output } = run("vite/bin/vite.js", [
        "build",
        "--outDir",
        outDir,
        "--emptyOutDir",
        "--logLevel",
        "error",
      ]);
      expect(status, output).toBe(0);
      expect(existsSync(join(outDir, "index.html"))).toBe(true);
    },
  );

  it("AC-2: typecheck (tsc --noEmit) exits 0", { timeout: 180_000 }, () => {
    const { status, output } = run("typescript/bin/tsc", ["--noEmit"]);
    expect(status, output).toBe(0);
  });

  it("AC-2: lint (eslint .) exits 0", { timeout: 180_000 }, () => {
    const { status, output } = run("eslint/bin/eslint.js", ["."]);
    expect(status, output).toBe(0);
  });

  it(
    "AC-2: format:check (prettier --check .) exits 0",
    { timeout: 180_000 },
    () => {
      const { status, output } = run("prettier/bin/prettier.cjs", [
        "--check",
        ".",
      ]);
      expect(status, output).toBe(0);
    },
  );
});
