import { BODY_BYTES_HEADER, byteFraction } from "./progress";
import { endLoad, reportLoad, startLoad } from "./store";

/**
 * Reads JSON while showing the load on the page's progress bar. When the server sends the body's size, the bar
 * follows the bytes; otherwise it moves on an estimate from `expectedMs`. `onProgress` gets the same fraction, for a
 * bar drawn next to what is loading.
 */
export async function fetchJsonWithProgress<T>(
  url: string,
  options: { init?: RequestInit; expectedMs?: number; onProgress?: (fraction: number | null) => void } = {},
): Promise<T> {
  const key = startLoad({ expectedMs: options.expectedMs });
  try {
    const response = await fetch(url, options.init);
    if (!response.ok) throw new Error(String(response.status));
    const total = Number(response.headers.get(BODY_BYTES_HEADER) ?? response.headers.get("Content-Length") ?? NaN);
    if (!response.body || !Number.isFinite(total) || total <= 0) return (await response.json()) as T;
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.byteLength;
      const fraction = byteFraction(received, total);
      reportLoad(key, fraction);
      options.onProgress?.(fraction);
    }
    const bytes = new Uint8Array(received);
    let at = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, at);
      at += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } finally {
    endLoad(key);
  }
}
