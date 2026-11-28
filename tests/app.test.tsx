import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { App } from "../src/App";

function pick(decade: number) {
  fireEvent.change(screen.getByRole("slider", { name: "Decade" }), {
    target: { value: String(decade) },
  });
}

function pointsText(): string {
  return document.querySelector(".points")?.textContent ?? "";
}

describe("Küchenuhr", () => {
  test("shows the first recipe without its year and without a hint", () => {
    render(<App />);
    expect(screen.getByText("Prunes, dried")).toBeInTheDocument();
    expect(screen.getByText("Recipe 1 of 8")).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("Prune tart");
    expect(document.body.textContent).not.toContain("A Proper Newe");
    expect(document.body.textContent).not.toContain("Not quite");
  });

  test("the slider reads the decade it stands on", () => {
    render(<App />);
    expect(screen.getByText("1700–1709")).toBeInTheDocument();
    pick(1660);
    expect(screen.getByText("1660–1669")).toBeInTheDocument();
  });

  test("an exact guess pays the full round and never shows a hint", () => {
    render(<App />);
    pick(1550);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1550–1559" }));

    expect(
      screen.getByRole("heading", { name: "Prune tart" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/spot on/)).toBeInTheDocument();
    expect(
      screen.getByText(/A Proper Newe Booke of Cokerye/),
    ).toBeInTheDocument();
    expect(pointsText()).toContain("1000");
    expect(document.body.textContent).not.toContain("One hint");
  });

  test("a guess that is too late hides the answer and shows the earlier clue", () => {
    render(<App />);
    pick(1600);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1600–1609" }));

    expect(
      screen.getByRole("heading", { name: /1600–1609 is 5 decades too late/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No ingredient on this table comes from the Americas/),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("Prune tart");

    pick(1550);
    fireEvent.click(
      screen.getByRole("button", { name: "Guess again 1550–1559" }),
    );
    expect(pointsText()).toContain("880");
    expect(screen.getByText(/1 hint shown, −120 points/)).toBeInTheDocument();
  });

  test("a guess that is too early gets the later clue", () => {
    render(<App />);
    pick(1500);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1500–1509" }));

    expect(
      screen.getByRole("heading", { name: /1500–1509 is 5 decades too early/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/still counted out with the spices/),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("Prune tart");
  });

  test("eight rounds end on the score screen, which can restart", () => {
    render(<App />);
    for (let i = 0; i < 8; i++) {
      pick(1550);
      fireEvent.click(screen.getByRole("button", { name: /^Guess 1550/ }));
      const retry = screen.queryByRole("button", { name: /^Guess again/ });
      if (retry) fireEvent.click(retry);
      fireEvent.click(
        screen.getByRole("button", {
          name: i === 7 ? "See the score" : "Next recipe",
        }),
      );
    }

    expect(
      screen.getByRole("heading", { name: "Your dating" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/of 8000 points/)).toBeInTheDocument();
    expect(screen.getByText("War bread")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Play again" }));
    expect(screen.getByText("Recipe 1 of 8")).toBeInTheDocument();
  });
});
