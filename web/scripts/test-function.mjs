#!/usr/bin/env node
// Offline test of the Netlify Function (no Netlify account and no API key needed).
// Bundles netlify/functions/ask.mjs with esbuild, the way Netlify does, then calls it
// with fake requests and checks the answers. With a real ANTHROPIC_API_KEY set it also
// asks one expert a short question.
import { build } from "esbuild";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(mkdtempSync(join(tmpdir(), "ask-fn-")), "ask.mjs");
await build({
  entryPoints: [join(WEB, "netlify/functions/ask.mjs")],
  bundle: true, platform: "node", format: "esm", target: "node20", outfile: out, logLevel: "warning",
  banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" },
});
const mod = await import(pathToFileURL(out).href);
const handler = mod.default;
let failed = 0;
const check = (name, ok, extra = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? ` — ${extra}` : ""}`); if (!ok) failed++; };
const post = (body, headers = {}) => handler(new Request("http://localhost/api/ask", {
  method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body),
}));
const realKey = process.env.ANTHROPIC_API_KEY;

check("function path is /api/ask", mod.config?.path === "/api/ask");
check("GET is refused", (await handler(new Request("http://localhost/api/ask"))).status === 405);

delete process.env.ANTHROPIC_API_KEY;
let r = await post({ mode: "agent", agent: "food-safety-specialist", messages: [{ role: "user", content: "hi" }] });
check("missing API key gives a clear 500", r.status === 500 && /ANTHROPIC_API_KEY/.test((await r.json()).error));

process.env.ANTHROPIC_API_KEY = realKey || "sk-ant-test-not-a-real-key";
r = await post({ mode: "agent", agent: "nobody", messages: [{ role: "user", content: "hi" }] });
check("unknown agent gives 400", r.status === 400, (await r.json()).error);
r = await post({ mode: "agent", agent: "restaurant-cfo", messages: [{ role: "assistant", content: "hi" }] });
check("conversation must end with the user", r.status === 400);
r = await post({ mode: "plan" });
check("plan needs a question", r.status === 400);
r = await post({ mode: "synthesize", question: "q", findings: [] });
check("synthesize needs findings", r.status === 400);
r = await post({ mode: "nope" });
check("unknown mode gives 400", r.status === 400);

process.env.APP_ACCESS_CODE = "lima-2027";
r = await post({ mode: "plan", question: "x" });
check("access code required when APP_ACCESS_CODE is set", r.status === 401);
r = await post({ mode: "plan", question: "" }, { "x-access-code": "wrong" });
check("wrong access code refused", r.status === 401);
r = await post({ mode: "plan", question: "" }, { "x-access-code": "lima-2027" });
check("right access code accepted", r.status === 400); // passes the gate, then fails validation
delete process.env.APP_ACCESS_CODE;

// A full request. With the fake key it must stream back a clear error line;
// with a real key it streams a real answer.
r = await post({ mode: "agent", agent: "local-seo-reputation-manager", messages: [{ role: "user", content: "In one sentence: what is your job?" }] });
const lines = (await r.text()).trim().split("\n").map((l) => JSON.parse(l));
const text = lines.filter((l) => l.t === "text").map((l) => l.v).join("");
const end = lines.at(-1);
if (realKey) {
  check("live answer streamed", r.status === 200 && end.t === "done" && text.length > 0, `${end.model}: ${text.slice(0, 160)}`);
} else {
  check("streams NDJSON and reports the API error in-band", r.status === 200 && r.headers.get("content-type").includes("ndjson") && end.t === "error", end.v);
}
console.log(failed ? `\n${failed} check(s) failed` : "\nAll function checks passed");
process.exit(failed ? 1 : 0);
