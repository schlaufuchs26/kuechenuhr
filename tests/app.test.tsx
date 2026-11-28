import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { App } from "../src/App";

function pointsText(): string {
  return document.querySelector(".points")?.textContent ?? "";
}

describe("Küchenuhr", () => {
  test("shows the first recipe without its year", () => {
    render(<App />);
    expect(screen.getByText("Pflaumen, getrocknet")).toBeInTheDocument();
    expect(screen.getByText("Rezept 1 von 8")).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("um 1550");
    expect(document.body.textContent).not.toContain("A Proper Newe");
  });

  test("an exact guess pays the full round and reveals the source", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "1550 bis 1559" }));
    fireEvent.click(screen.getByRole("button", { name: "Tipp abgeben" }));

    expect(
      screen.getByRole("heading", { name: "Pflaumentorte" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/genau getroffen/)).toBeInTheDocument();
    expect(
      screen.getByText(/A Proper Newe Booke of Cokerye/),
    ).toBeInTheDocument();
    expect(pointsText()).toContain("1000");
  });

  test("an opened hint costs 120 points", () => {
    render(<App />);
    fireEvent.click(
      screen.getByRole("button", { name: /Zutatendaten öffnen/ }),
    );
    expect(
      screen.getByText(/Keine Zutat stammt aus Amerika/),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "1550 bis 1559" }));
    fireEvent.click(screen.getByRole("button", { name: "Tipp abgeben" }));
    expect(pointsText()).toContain("880");
  });

  test("a guess a decade off pays 850, a wrong century pays nothing", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "1560 bis 1569" }));
    fireEvent.click(screen.getByRole("button", { name: "Tipp abgeben" }));
    expect(screen.getByText(/ein Jahrzehnt daneben/)).toBeInTheDocument();
    expect(pointsText()).toContain("850");

    fireEvent.click(screen.getByRole("button", { name: "Nächstes Rezept" }));
    fireEvent.click(screen.getByRole("button", { name: "1900 bis 1909" }));
    fireEvent.click(screen.getByRole("button", { name: "Tipp abgeben" }));
    expect(pointsText()).toContain("0");
  });

  test("eight guesses end on the score screen, which can restart", () => {
    render(<App />);
    for (let i = 0; i < 8; i++) {
      fireEvent.click(screen.getByRole("button", { name: "1500 bis 1509" }));
      fireEvent.click(screen.getByRole("button", { name: "Tipp abgeben" }));
      fireEvent.click(
        screen.getByRole("button", {
          name: i === 7 ? "Zum Ergebnis" : "Nächstes Rezept",
        }),
      );
    }

    expect(
      screen.getByRole("heading", { name: "Deine Datierung" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/von 8000 Punkten/)).toBeInTheDocument();
    expect(screen.getByText("Kriegsbrot")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Nochmal spielen" }));
    expect(screen.getByText("Rezept 1 von 8")).toBeInTheDocument();
  });
});
