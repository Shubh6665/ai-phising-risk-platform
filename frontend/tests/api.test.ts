import { describe, it, expect, vi, afterEach } from "vitest";
import { analyzeEmail, ApiError } from "../src/services/api";

describe("API Service (analyzeEmail)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("sends POST /api/v1/analyze with JSON body and returns parsed response", async () => {
    const mockPayload = {
      request_id: "req-api-001",
      risk_score: 75.0,
      classification: "High" as const,
      ml_probability: 0.7,
      nlp_probability: 0.8,
      rule_bonus: 15.0,
      analysis_id: "uuid-123",
      evidence: [],
      evidence_status: "empty" as const,
      requires_escalation: true,
      escalation_reason: "High tier",
      url_analysis: [],
      explanation: null,
    };

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(mockPayload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const res = await analyzeEmail({ subject: "Alert", text: "Verify now" });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(String(url)).toContain("/api/v1/analyze");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({ "Content-Type": "application/json" });
    expect(init?.body).toBe(JSON.stringify({ subject: "Alert", text: "Verify now" }));
    expect(res).toEqual(mockPayload);
  });

  it("throws ApiError with backend detail message on non-2xx JSON response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "database_error", detail: "Failed to persist analysis result." }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      })
    );

    await expect(analyzeEmail({ text: "Sample email" })).rejects.toMatchObject({
      name: "ApiError",
      status: 500,
      message: "Failed to persist analysis result.",
    });
  });

  it("throws user-friendly ApiError when backend connection fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(analyzeEmail({ text: "Sample email" })).rejects.toThrowError(ApiError);
    await expect(analyzeEmail({ text: "Sample email" })).rejects.toMatchObject({
      status: 0,
      message: expect.stringContaining("Could not connect to the analysis backend server"),
    });
  });

  it("throws timeout ApiError when request exceeds configured timeout", async () => {
    const abortErr = new Error("Aborted");
    abortErr.name = "AbortError";
    vi.spyOn(globalThis, "fetch").mockRejectedValue(abortErr);

    await expect(analyzeEmail({ text: "Sample email" }, 5000)).rejects.toMatchObject({
      status: 408,
      message: expect.stringContaining("timed out after 5s"),
    });
  });
});
