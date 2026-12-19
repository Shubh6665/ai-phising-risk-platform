import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChroniclePage } from "../pages/ChroniclePage";
import { App } from "../App";

vi.mock("lenis", () => ({
  default: class {
    raf() {}
    destroy() {}
  },
}));

vi.stubGlobal(
  "IntersectionObserver",
  class {
    constructor(_callback: IntersectionObserverCallback) {}
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  },
);

describe("ChroniclePage", () => {
  it("is reachable from the top-level masthead route", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("link", { name: /\[03\] ENGINEERING CHRONICLE/i }));
    expect(screen.getByRole("heading", { name: "How I Built the Backend" })).toBeInTheDocument();
  });

  it("jumps to a phase from the horizontal build rail", () => {
    render(<ChroniclePage />);

    const phaseFour = screen.getByRole("button", { name: "Jump to Phase 04 DistilBERT" });
    fireEvent.click(phaseFour);

    expect(phaseFour).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("heading", { name: "F1 kept climbing; the validation loss raised a flag." })).toBeInTheDocument();
  });

  it("renders distinct engineering stories with expandable under-the-hood notes", () => {
    render(<ChroniclePage />);

    expect(screen.getAllByText("What I Actually Learned (Under the Hood)")).toHaveLength(9);
    expect(screen.queryByText("THE BET")).not.toBeInTheDocument();
    expect(screen.queryByText("THE REALITY CHECK")).not.toBeInTheDocument();
    expect(screen.getByText("U+FFFD", { selector: "code" })).toBeInTheDocument();
    expect(screen.getByText(/A serialized estimator is only half an artifact/)).toBeInTheDocument();
  });

  it("renders verified corpus, NLP, calculated-delta, and final-suite metrics", () => {
    render(<ChroniclePage />);

    expect(screen.getAllByText("82,249").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/0\.9949/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/235 passed/i).length).toBeGreaterThan(0);
    expect(screen.getByText("+0.1345")).toBeInTheDocument();
    expect(screen.getByText("−1,184")).toBeInTheDocument();
    expect(screen.getByText("97.3%")).toBeInTheDocument();
  });

  it("toggles the sanitizer from broken input to a cleaned URL-preserving result", () => {
    render(<ChroniclePage />);

    const playground = screen.getByRole("region", { name: "Email sanitizer playground" });
    expect(within(playground).getByText(/accountâ€™s/)).toBeInTheDocument();
    fireEvent.click(within(playground).getByRole("button", { name: "CLEANED OUTPUT" }));

    expect(within(playground).getByText(/account’s access needs review/)).toBeInTheDocument();
    expect(within(playground).getByText(/http:\/\/192\.168\.1\.5\/verify\?case=481&source=mail/)).toBeInTheDocument();
    expect(within(playground).getByRole("button", { name: "CLEANED OUTPUT" })).toHaveAttribute("aria-pressed", "true");
  });

  it("switches token-length examples and separates BERT truncation from full-body URL scanning", () => {
    render(<ChroniclePage />);

    const playground = screen.getByRole("region", { name: "DistilBERT token truncation playground" });
    expect(within(playground).getByText(/605 tokens cut from the right/)).toBeInTheDocument();
    expect(within(playground).getByText(/past the 512-token cut; still found by the full-body URL scan/)).toBeInTheDocument();

    fireEvent.click(within(playground).getByRole("button", { name: "Borderline email" }));
    expect(within(playground).getByText("nothing cut")).toBeInTheDocument();
    expect(within(playground).getByText(/inside DistilBERT input/)).toBeInTheDocument();

    fireEvent.click(within(playground).getByRole("button", { name: "Short email" }));
    expect(within(playground).getByText("No URL in this illustrative message. The feature code scans the full input either way.")).toBeInTheDocument();
  });

  it("updates ensemble score and escalation as the visitor changes inputs", async () => {
    render(<ChroniclePage />);

    const simulator = screen.getByRole("region", { name: "Live deterministic ensemble simulator" });
    const score = within(simulator).getByLabelText("Current risk score");
    expect(score).toHaveTextContent("56.0");

    fireEvent.click(within(simulator).getByRole("checkbox", { name: "has_suspicious_url (+10)" }));
    expect(score).toHaveTextContent("66.0");
    expect(await within(simulator).findByText(/Risk score ≥ 60/)).toBeInTheDocument();

    fireEvent.change(within(simulator).getByRole("slider", { name: "Random Forest Prob" }), { target: { value: "0.30" } });
    expect(score).toHaveTextContent("50.0");
    expect(await within(simulator).findByText(/Model divergence > 0.30/)).toBeInTheDocument();
  });

  it("shows source-backed code diffs and visible evidence cards without tabs", () => {
    render(<ChroniclePage />);

    expect(screen.getAllByRole("button", { name: /10 numeric features, src\/features\/feature_pipeline\.py/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("region", { name: /Gemini architecture debug window/i }).length).toBeGreaterThan(0);
    expect(screen.getByText('if state.get("tool_errors"):')).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });
});
