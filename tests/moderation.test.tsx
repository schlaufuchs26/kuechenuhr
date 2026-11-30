import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { CandidateRound, PoolFile } from "../src/game/types";
import { ModerationApp } from "../src/ModerationApp";
import { makeCandidate } from "./fixtures";

function candidate(id = "test-pudding"): CandidateRound {
  return {
    ...makeCandidate({ id }),
    proposedAt: "2026-11-30T10:00:00.000Z",
    gates: [
      { name: "quote-in-source", ok: true, detail: "quote found at offset 42" },
      { name: "photo-clean", ok: true, detail: "CLEAN: plain bowl" },
    ],
  };
}

function pool(candidates: CandidateRound[] = [candidate()]): PoolFile {
  return { version: 1, candidates, accepted: [], rejected: [] };
}

describe("the moderation build", () => {
  test("shows the candidate's answer, source, gates and both decisions", () => {
    render(
      <ModerationApp
        pool={pool()}
        onAccept={async () => undefined}
        onReject={async () => undefined}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Judge this round" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1740–1749 · 1747")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Scan" }).getAttribute("href"),
    ).toMatch(/archive\.org/);
    expect(screen.getByText(/quote found at offset 42/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Accept" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument();
    // The game is still the game: the quote and the slider are on the page.
    expect(screen.getByText(/Take two fowls or rabbits/)).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Decade" })).toBeInTheDocument();
  });

  test("accepting hands the candidate's id to the server call", () => {
    const accepted: string[] = [];
    render(
      <ModerationApp
        pool={pool()}
        onAccept={async (id) => {
          accepted.push(id);
        }}
        onReject={async () => undefined}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(accepted).toEqual(["test-pudding"]);
  });

  test("rejecting sends the chosen reason and the note", () => {
    const rejected: Array<[string, string]> = [];
    render(
      <ModerationApp
        pool={pool()}
        onAccept={async () => undefined}
        onReject={async (id, reason) => {
          rejected.push([id, reason]);
        }}
      />,
    );
    fireEvent.change(screen.getByLabelText("Reject reason"), {
      target: { value: "wrong decade" },
    });
    fireEvent.change(screen.getByLabelText("Reject note"), {
      target: { value: "it belongs to the 1760s" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(rejected).toEqual([
      ["test-pudding", "wrong decade: it belongs to the 1760s"],
    ]);
  });

  test("shows a failed decision instead of swallowing it", async () => {
    render(
      <ModerationApp
        pool={pool()}
        onAccept={async () => {
          throw new Error("pool write failed");
        }}
        onReject={async () => undefined}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("pool write failed");
    });
  });

  test("an empty queue says so and points at the public game", () => {
    render(
      <ModerationApp
        pool={pool([])}
        onAccept={async () => undefined}
        onReject={async () => undefined}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Nothing to judge." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "/" })).toBeInTheDocument();
  });
});
