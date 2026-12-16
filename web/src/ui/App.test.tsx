import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App.tsx";

describe("App", () => {
  it("AC-6, AC-7: renders the Todo Trial heading inside a card in the main landmark (StrictMode)", () => {
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Todo Trial",
    });
    expect(heading).toBeInTheDocument();
    const main = screen.getByRole("main");
    expect(main).toContainElement(heading);
    expect(heading.closest(".card")).not.toBeNull();
  });

  it("AC-6: the main landmark is the page container and holds exactly one card and one h1", () => {
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );

    const main = screen.getByRole("main");
    expect(main).toHaveClass("page");
    expect(main.querySelectorAll(".card")).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});
