import type { components, operations } from "./schema";

export type Contact = components["schemas"]["PreviewContact"];
type Directory = operations["getPreview"]["responses"][200]["content"]["application/json"];

export async function getPreview(): Promise<Directory | null> {
  try {
    const origin = process.env.API_ORIGIN ?? "http://127.0.0.1:8080";
    const response = await fetch(new URL("/api/v1/preview", origin), {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    const data: Directory = await response.json();
    return Array.isArray(data?.contacts) ? data : null;
  } catch {
    return null;
  }
}
