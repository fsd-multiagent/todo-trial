// @vitest-environment node
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import viteConfig from "../../vite.config.ts";

const webDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (path: string) => readFileSync(resolve(webDir, path), "utf8");

describe("web/vite.config.ts", () => {
  it("AC-3: dev server is 127.0.0.1:5173 with strictPort", () => {
    expect(viteConfig.server).toMatchObject({
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,
    });
  });

  it("AC-3: Vitest uses jsdom and includes only unit tests and the README test", () => {
    const test = viteConfig.test ?? {};
    expect(test.environment).toBe("jsdom");
    expect(test.include).toEqual([
      "src/**/*.test.{ts,tsx}",
      "e2e/readme.test.ts",
    ]);
    expect(test.include?.some((glob) => glob.includes(".spec."))).toBe(false);
  });
});

describe("Vitest setup file", () => {
  it("AC-7: one setup file under src/test/ is registered for all tests", () => {
    expect(viteConfig.test?.setupFiles).toEqual(["src/test/setup.ts"]);
  });

  it("AC-7: the setup file registers the jest-dom matchers for Vitest", () => {
    expect(read("src/test/setup.ts")).toMatch(
      /^import "@testing-library\/jest-dom\/vitest";$/m,
    );
  });
});

describe("web/index.html and main.tsx", () => {
  const html = read("index.html");

  it('AC-5: index.html has lang="en" and the title "Todo Trial"', () => {
    expect(html).toMatch(/<html[^>]*\blang="en"/);
    expect(html).toContain("<title>Todo Trial</title>");
  });

  it("AC-5: index.html references only local files", () => {
    const refs = [...html.matchAll(/\b(?:src|href)\s*=\s*"([^"]*)"/g)].map(
      (match) => match[1],
    );
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      expect(ref, ref).toMatch(/^\/(?!\/)/);
    }
    expect(html).not.toMatch(/(https?:)?\/\/[a-z0-9.-]+\.[a-z]/i);
  });

  it("AC-5: main.tsx mounts <App /> inside <StrictMode>", () => {
    const main = read("src/main.tsx");
    expect(main).toMatch(/<StrictMode>\s*<App \/>\s*<\/StrictMode>/);
  });
});

describe("web/src/ui/app.css", () => {
  const css = read("src/ui/app.css");

  it("AC-6: defines every DESIGN.md token as a CSS custom property", () => {
    const tokens: Record<string, string> = {
      "--color-page": "#f6f7f9",
      "--color-surface": "#ffffff",
      "--color-text": "#1f2328",
      "--color-text-muted": "#57606a",
      "--color-primary": "#1d5fbf",
      "--color-primary-hover": "#174c99",
      "--color-on-primary": "#ffffff",
      "--color-focus-ring": "#1d5fbf",
      "--color-control-border": "#6e7781",
      "--color-divider": "#d0d7de",
      "--color-error": "#b3261e",
      "--color-error-surface": "#fdecea",
      "--font-title-size": "1.75rem",
      "--font-title-weight": "700",
      "--font-title-line-height": "1.2",
      "--font-body-size": "1rem",
      "--font-body-weight": "400",
      "--font-body-line-height": "1.5",
      "--font-label-size": "0.875rem",
      "--font-label-weight": "600",
      "--font-label-line-height": "1.4",
      "--font-small-size": "0.875rem",
      "--font-small-weight": "400",
      "--font-small-line-height": "1.4",
      "--rounded-sm": "4px",
      "--rounded-md": "6px",
      "--spacing-1": "4px",
      "--spacing-2": "8px",
      "--spacing-3": "12px",
      "--spacing-4": "16px",
      "--spacing-6": "24px",
      "--spacing-8": "32px",
      "--spacing-content-max": "40rem",
      "--spacing-target-min": "44px",
    };
    for (const [name, value] of Object.entries(tokens)) {
      const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      expect(css, name).toMatch(new RegExp(`${name}:\\s*${escaped};`, "i"));
    }
    expect(css).toMatch(/--font-stack:\s*system-ui,/);
  });

  it("AC-6: uses the system font stack, no web fonts or remote URLs", () => {
    expect(css).toContain("font-family: var(--font-stack)");
    expect(css).not.toMatch(/@font-face|@import|url\(/);
  });

  const rule = (selector: string): string => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(css);
    expect(match, selector).not.toBeNull();
    return match?.[1] ?? "";
  };

  it("AC-6: .page is styled per {components.page-container}", () => {
    const body = rule(".page");
    expect(body).toMatch(/max-width:\s*var\(--spacing-content-max\);/);
    expect(body).toMatch(/padding-inline:\s*var\(--spacing-4\);/);
    expect(body).toMatch(/padding-block:\s*var\(--spacing-8\);/);
    expect(body).toMatch(/background(-color)?:\s*var\(--color-page\);/);
    expect(body).toMatch(/margin-inline:\s*auto;/);
  });

  it("AC-6: .card is styled per {components.card}", () => {
    const body = rule(".card");
    expect(body).toMatch(/background(-color)?:\s*var\(--color-surface\);/);
    expect(body).toMatch(/border[^:]*:[^;]*var\(--color-divider\)/);
    expect(body).toMatch(/border-radius:\s*var\(--rounded-md\);/);
    expect(body).toMatch(/padding:\s*var\(--spacing-6\);/);
  });

  it("AC-6: the focus outline is not removed anywhere", () => {
    expect(css).not.toMatch(/outline:\s*(none|0)\b/);
  });

  it("AC-6: focus-visible outline per {components.focus-indicator}", () => {
    expect(css).toMatch(
      /:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--color-focus-ring\);[^}]*outline-offset:\s*2px;/,
    );
  });
});
