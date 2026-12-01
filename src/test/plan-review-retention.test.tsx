import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlanReview } from "@/components/plan-review";

vi.mock("@/hooks/use-plans", () => ({
  PLANS_KEY: ["/api/plans"],
  usePlans: () => ({ data: [{
    id: "a0f62364-478e-4e8d-aef4-3c74e6ef280f", name: "My First Week", description: "Saved schedule", status: "active",
    startDate: "2026-11-24", endDate: "2026-11-30", createdAt: "2026-11-20T00:00:00Z", updatedAt: "2026-11-24T00:00:00Z",
    approvedAt: "2026-11-24T00:00:00Z", version: 2, conversationId: "c0f62364-478e-4e8d-aef4-3c74e6ef280f", schedule: [],
  }] }), saveDraftItems: vi.fn(), approvePlan: vi.fn(), rejectPlan: vi.fn(),
}));

afterEach(() => { cleanup(); });

describe("approved plan retention", () => {
  it("keeps the saved plan card available in Larry's original conversation", async () => {
    render(<PlanReview conversationId="c0f62364-478e-4e8d-aef4-3c74e6ef280f" openSignal={0} />);
    const card = screen.getByRole("button", { name: /Open approved week/ });
    expect(card).toHaveTextContent("saved plan");
    fireEvent.click(card);
    expect(await screen.findByText(/Saved plan v2/)).toBeInTheDocument();
  });
});