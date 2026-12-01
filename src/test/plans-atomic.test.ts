import { beforeEach, describe, expect, it, vi } from "vitest";
import { approveDraft, updatePlanSchedule } from "@/server/plans.server";

const db = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn(), getHabits: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: db.from, rpc: db.rpc } }));
vi.mock("@/server/storage.server", () => ({ localDate: () => "2026-11-24", storageFor: () => ({ getHabits: db.getHabits }) }));

const id = "a0f62364-478e-4e8d-aef4-3c74e6ef280f";
const row = (status: string, version: number) => ({
  id, user_id: "owner-a", name: "My First Week", description: "Saved plan", status,
  start_date: "2026-11-24", end_date: "2026-11-30", schedule: [], created_at: "2026-11-20T00:00:00Z",
  updated_at: "2026-11-24T00:00:00Z", approved_at: status === "active" ? "2026-11-24T00:00:00Z" : null,
  version, conversation_id: "c0f62364-478e-4e8d-aef4-3c74e6ef280f",
});

beforeEach(() => {
  vi.clearAllMocks();
  db.rpc.mockResolvedValue({ data: row("active", 2), error: null });
  db.getHabits.mockResolvedValue([]);
  db.from.mockImplementation(() => {
    const chain: Record<string, unknown> = {
      select: () => chain,
      eq: () => chain,
      maybeSingle: () => Promise.resolve({ data: row("active", 4), error: null }),
    };
    return chain;
  });
});

describe("atomic plan actions", () => {
  it("routes repeated approval requests through the same idempotent, owner-scoped database action", async () => {
    const first = await approveDraft("owner-a", id, 300);
    const retry = await approveDraft("owner-a", id, 300);
    expect(first.status).toBe("active");
    expect(retry.id).toBe(id);
    expect(db.rpc).toHaveBeenNthCalledWith(1, "approve_plan_atomic", { p_user_id: "owner-a", p_plan_id: id, p_tz_offset_minutes: 300 });
    expect(db.rpc).toHaveBeenCalledTimes(2);
  });

  it("sends the saved version, authenticated owner, and validated schedule in one edit action", async () => {
    const updated = await updatePlanSchedule("owner-a", id, [{
      id: "activity-1", title: "Study Spanish", date: "2026-11-24", start: "09:00", durationMinutes: 30,
      category: "learning", character: "Sensei", habitId: null,
    }], 300);
    expect(updated.id).toBe(id);
    expect(db.rpc).toHaveBeenCalledWith("save_plan_schedule_atomic", expect.objectContaining({
      p_user_id: "owner-a", p_plan_id: id, p_tz_offset_minutes: 300, p_expected_version: 4,
    }));
  });
});