import { beforeEach, describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { App, dayFromLocation } from "../src/App";

function pick(decade: number) {
  fireEvent.change(screen.getByRole("slider", { name: "Decade" }), {
    target: { value: String(decade) },
  });
}

function pointsText(): string {
  return document.querySelector(".points")?.textContent ?? "";
}

function photoSrc(): string {
  return screen.getByRole("img").getAttribute("src") ?? "";
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("Küchenuhr", () => {
  test("today plays the newest five accepted rounds, newest first", () => {
    render(<App day="2026-11-30" />);
    expect(screen.getByText("Recipe 1 of 5")).toBeInTheDocument();
    expect(
      screen.getByText(/WAR BREAD\. 2 cups boiling water/),
    ).toBeInTheDocument();
    expect(photoSrc()).toMatch(/round-8\.jpg$/);
    // The dish name and the source stay hidden until the reveal.
    expect(document.body.textContent).not.toContain("War bread");
    expect(document.body.textContent).not.toContain("Foods That Will Win");
    // The public game keeps the cheat sheet the moderation build hides.
    expect(screen.getByText(/Cheat sheet/)).toBeInTheDocument();
  });

  test("an earlier day plays the five newest rounds as of that day", () => {
    render(<App day="2026-11-25" />);
    expect(screen.getByText("Recipe 1 of 5")).toBeInTheDocument();
    expect(photoSrc()).toMatch(/round-5\.jpg$/);
  });

  test("a day before the fifth acceptance plays what exists", () => {
    render(<App day="2026-11-21" />);
    expect(screen.getByText("Recipe 1 of 1")).toBeInTheDocument();
    expect(screen.getByText(/Take prunes and set them/)).toBeInTheDocument();
    expect(photoSrc()).toMatch(/round-1\.jpg$/);
  });

  test("Earlier walks back a day", () => {
    render(<App day="2026-11-25" />);
    fireEvent.click(screen.getByRole("button", { name: "← Earlier" }));
    expect(screen.getByText("Recipe 1 of 4")).toBeInTheDocument();
    expect(screen.getByLabelText("Play a day")).toHaveValue("2026-11-24");
  });

  test("the date input jumps to a day, and Today comes back", () => {
    render(<App day="2026-11-30" />);
    fireEvent.change(screen.getByLabelText("Play a day"), {
      target: { value: "2026-11-26" },
    });
    expect(screen.getByRole("img").getAttribute("src")).toMatch(
      /round-6\.jpg$/,
    );
    expect(screen.getByLabelText("Play a day")).toHaveValue("2026-11-26");

    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(screen.getByText("Recipe 1 of 5")).toBeInTheDocument();
  });

  test("a day with no accepted round says so", () => {
    render(<App day="2026-11-20" />);
    expect(
      screen.getByRole("heading", {
        name: "No recipes were accepted for 2026-11-20.",
      }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Play today" }));
    expect(screen.getByText("Recipe 1 of 5")).toBeInTheDocument();
  });

  test("reads a pinned day from the query string", () => {
    expect(dayFromLocation("?day=2026-11-25")).toBe("2026-11-25");
    expect(dayFromLocation("?day=nonsense")).toBeNull();
    expect(dayFromLocation("")).toBeNull();
  });

  test("the slider reads the decade it stands on", () => {
    render(<App day="2026-11-21" />);
    expect(screen.getByText("1700–1709")).toBeInTheDocument();
    pick(1660);
    expect(screen.getByText("1660–1669")).toBeInTheDocument();
  });

  test("an exact guess pays the full round and reveals at once", () => {
    render(<App day="2026-11-21" />);
    pick(1550);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1550–1559" }));

    expect(
      screen.getByRole("heading", { name: "Prune tart" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/A Proper Newe Booke of Cokerye/),
    ).toBeInTheDocument();
    expect(pointsText()).toContain("1000");
    expect(screen.queryByRole("button", { name: /^Guess again/ })).toBeNull();
    expect(document.body.textContent).not.toMatch(/decades? off/);
  });

  test("a neighbouring decade reveals at once and pays 850", () => {
    render(<App day="2026-11-21" />);
    pick(1560);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1560–1569" }));

    expect(pointsText()).toContain("850");
    expect(pointsText()).toContain("of 1000");
    expect(
      screen.getByRole("heading", { name: "Prune tart" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/your guess: 1560–1569/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Guess again/ })).toBeNull();
  });

  test("a wrong-century guess pays nothing and still ends the round", () => {
    render(<App day="2026-11-21" />);
    pick(1800);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1800–1809" }));

    expect(pointsText()).toContain("0");
    expect(
      screen.getByRole("heading", { name: "Prune tart" }),
    ).toBeInTheDocument();
  });

  test("one guess ends the round: no retry button and no slider", () => {
    render(<App day="2026-11-21" />);
    pick(1560);
    fireEvent.click(screen.getByRole("button", { name: "Guess 1560–1569" }));

    expect(screen.queryByRole("button", { name: /^Guess again/ })).toBeNull();
    expect(screen.queryByRole("slider", { name: "Decade" })).toBeNull();
    expect(document.body.textContent).not.toContain("One hint");
  });

  test("five rounds end on the score screen, which can restart", () => {
    render(<App day="2026-11-30" />);
    for (let i = 0; i < 5; i++) {
      pick(1550);
      fireEvent.click(screen.getByRole("button", { name: /^Guess 1550/ }));
      fireEvent.click(
        screen.getByRole("button", {
          name: i === 4 ? "See the score" : "Next recipe",
        }),
      );
    }

    expect(
      screen.getByRole("heading", { name: "Your dating" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/of 5000 points/)).toBeInTheDocument();
    expect(screen.getByText("War bread")).toBeInTheDocument();
    expect(screen.queryByText("Off by")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Play again" }));
    expect(screen.getByText("Recipe 1 of 5")).toBeInTheDocument();
  });
});
