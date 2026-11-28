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
  test("shows the first recipe as photo and quote, without its name or year", () => {
    render(<App />);
    expect(screen.getByText(/Take prunes and set them/)).toBeInTheDocument();
    expect(screen.getByText("Recipe 1 of 8")).toBeInTheDocument();
    const photo = screen.getByRole("img");
    expect(photo.getAttribute("src")).toMatch(/round-1\.jpg$/);
    expect(photo.getAttribute("alt")).not.toContain("Prune");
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
    expect(
      screen.getByText(/A Proper Newe Booke of Cokerye/),
    ).toBeInTheDocument();
    expect(pointsText()).toContain("1000");
    expect(document.body.textContent).not.toContain("One hint");
    // The reveal names the answer and the guess, never the distance.
    expect(document.body.textContent).not.toMatch(/decades? off/);
  });

  test("a neighbouring decade is called close and never gets a count", () => {
    render(<App />);
    pick(1560);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1560–1569" }));

    const heading = screen.getByRole("heading", { name: /That is/ });
    expect(heading).toHaveTextContent("That is close");
    expect(heading.textContent).not.toMatch(/\d/);
    expect(
      screen.getByText(/Nothing in this recipe comes from the Americas/),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("Prune tart");
  });

  test("a few decades off is 'a little', a long way off is 'much'", () => {
    render(<App />);
    pick(1570);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1570–1579" }));
    expect(
      screen.getByRole("heading", { name: "That is a little too late" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Nothing in this recipe comes from the Americas/),
    ).toBeInTheDocument();
  });

  test("a far early guess is 'much too early' and gets the later clue", () => {
    render(<App />);
    pick(1500);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1500–1509" }));

    const heading = screen.getByRole("heading", { name: /That is/ });
    expect(heading).toHaveTextContent("That is much too early");
    expect(heading.textContent).not.toMatch(/\d/);
    expect(
      screen.getByText(/first generation of English printed cookery/),
    ).toBeInTheDocument();
  });

  test("a hinted retry costs 120 points of the round", () => {
    render(<App />);
    pick(1560);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1560–1569" }));
    pick(1550);
    fireEvent.click(
      screen.getByRole("button", { name: "Guess again 1550–1559" }),
    );
    expect(pointsText()).toContain("880");
    expect(screen.getByText(/1 hint shown, −120 points/)).toBeInTheDocument();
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
    expect(screen.queryByText("Off by")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Play again" }));
    expect(screen.getByText("Recipe 1 of 8")).toBeInTheDocument();
  });
});
