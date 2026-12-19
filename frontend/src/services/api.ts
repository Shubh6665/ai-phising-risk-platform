import { AnalyzeRequest, AnalyzeResponse, ErrorResponse } from "../types/api";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const DEFAULT_REQUEST_TIMEOUT_MS = 90_000;

export class ApiError extends Error {
  status: number;
  data?: ErrorResponse;

  constructor(message: string, status: number, data?: ErrorResponse) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Submit an email for analysis to the FastAPI backend.
 *
 * @param payload - Subject and body text to analyze
 * @param timeoutMs - Request timeout in milliseconds (default 90s; allows both configured LLM attempts to time out)
 * @returns Parsed AnalyzeResponse
 */
export async function analyzeEmail(
  payload: AnalyzeRequest,
  timeoutMs: number = DEFAULT_REQUEST_TIMEOUT_MS
): Promise<AnalyzeResponse> {
  const url = `${API_BASE_URL}/api/v1/analyze`;
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      let errorData: ErrorResponse | undefined;
      try {
        errorData = await response.json();
      } catch {
        // Response was not JSON
      }

      const message = errorData?.detail || `API request failed with status ${response.status}`;
      throw new ApiError(message, response.status, errorData);
    }

    const data: AnalyzeResponse = await response.json();
    return data;
  } catch (err: unknown) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(
        `Analysis request timed out after ${Math.round(timeoutMs / 1000)}s. Please try again.`,
        408
      );
    }
    const rawMessage = err instanceof Error ? err.message : "";
    const isConnectionError =
      !rawMessage ||
      rawMessage === "Failed to fetch" ||
      rawMessage.toLowerCase().includes("could not connect") ||
      rawMessage.toLowerCase().includes("access control") ||
      rawMessage.toLowerCase().includes("networkerror");

    const message = isConnectionError
      ? "Could not connect to the analysis backend server. Please verify the FastAPI backend is running on http://127.0.0.1:8000."
      : rawMessage || "Network error: Unable to contact analysis backend.";
    throw new ApiError(message, 0);
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

