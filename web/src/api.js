// Calls the Netlify Function at /api/ask and reads its stream of JSON lines.
// The Claude API key stays on the server; the browser only sends the question.

const ACCESS_KEY = "experts21-access-code";

export const getAccessCode = () => localStorage.getItem(ACCESS_KEY) || "";
export const setAccessCode = (code) =>
  code ? localStorage.setItem(ACCESS_KEY, code) : localStorage.removeItem(ACCESS_KEY);

export class AccessError extends Error {}

/**
 * POST a request to /api/ask and stream the answer.
 * @param {object} body  see netlify/functions/ask.mjs for the request shapes
 * @param {{onText?: (full: string) => void, signal?: AbortSignal}} opts
 * @returns {Promise<{text: string, status: "done"|"cut"|"error", error?: string, model?: string, stop?: string}>}
 */
export async function ask(body, { onText, signal } = {}) {
  let res;
  try {
    res = await fetch("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json", "x-access-code": getAccessCode() },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") return { text: "", status: "error", error: "Stopped." };
    return { text: "", status: "error", error: "Could not reach the server. Check your connection." };
  }

  if (res.status === 401) throw new AccessError("Access code needed");
  if (!res.ok || !res.body) {
    let msg = `Server error ${res.status}`;
    try {
      const data = await res.json();
      if (data.error) msg = data.error;
    } catch {
      if (res.status === 404) msg = "The /api/ask function was not found. Deploy on Netlify, or run `netlify dev` locally.";
    }
    return { text: "", status: "error", error: msg };
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  const result = { status: "cut" }; // no "done" line = the stream ended early

  const handle = (line) => {
    if (!line.trim()) return;
    let ev;
    try { ev = JSON.parse(line); } catch { return; }
    if (ev.t === "text") {
      text += ev.v;
      onText?.(text);
    } else if (ev.t === "done") {
      if (result.status !== "error") result.status = ev.stop === "max_tokens" ? "cut" : "done";
      result.model = ev.model;
      result.stop = ev.stop;
    } else if (ev.t === "cut") {
      result.status = "cut";
    } else if (ev.t === "error") {
      result.status = "error";
      result.error = ev.v;
    }
  };

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      lines.forEach(handle);
    }
    handle(buffer);
  } catch (err) {
    if (err.name === "AbortError") return { text, status: "error", error: "Stopped." };
    if (result.status !== "error") result.status = "cut";
  }
  return { text, ...result };
}
