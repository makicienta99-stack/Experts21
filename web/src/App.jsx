import { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import team from "./generated/team.json";
import { ask, AccessError, getAccessCode, setAccessCode } from "./api.js";

const TEAM_ID = "__team__";
const STORE_KEY = "experts21-chats-v1";

const MODEL_LABEL = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku" };
const MODEL_HINT = {
  opus: "Deep judgment: strategy, legal and finance",
  sonnet: "Specialist work",
  haiku: "Fast, simple lookups",
};
const COLORS = {
  red: "#c2410c", orange: "#d97706", yellow: "#a16207", green: "#15803d", blue: "#1d4ed8",
  purple: "#7e22ce", pink: "#be185d", cyan: "#0e7490", gray: "#4b5563",
};

const agents = team.agents;
const byId = Object.fromEntries(agents.map((a) => [a.id, a]));
const orchestrator = byId.orchestrator;
const experts = agents.filter((a) => a.id !== "orchestrator");

const STARTERS = {
  [TEAM_ID]: [
    "Should my first restaurant be fast-casual pollo a la brasa or a full-service cevichería, and where?",
    "How much money do I need to open, and how should I finance it?",
    "Build a 90-day launch plan that ties in my Peruvian cotton clothing brand.",
  ],
  default: [
    "Introduce yourself and tell me how you can help.",
    "What are the three most important things I should do first in your area?",
  ],
};

function loadChats() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}

// ---------- small components ----------
function Avatar({ agent, size = 36, team: isTeam }) {
  const bg = isTeam ? "#0f172a" : COLORS[agent?.color] || COLORS.gray;
  return (
    <span className="avatar" style={{ width: size, height: size, background: bg, fontSize: size * 0.42 }} aria-hidden>
      {isTeam ? "★" : agent?.name?.[0] || "?"}
    </span>
  );
}

function ModelBadge({ model }) {
  return (
    <span className={`badge badge-${model}`} title={MODEL_HINT[model]}>
      {MODEL_LABEL[model] || model}
    </span>
  );
}

function Md({ children }) {
  return (
    <div className="md">
      <Markdown remarkPlugins={[remarkGfm]} components={{ a: (p) => <a {...p} target="_blank" rel="noreferrer noopener" /> }}>
        {children || ""}
      </Markdown>
    </div>
  );
}

function StatusNote({ status, error }) {
  if (status === "error") return <div className="note note-error">⚠ {error || "Something went wrong."}</div>;
  if (status === "cut") return <div className="note note-warn">This answer was cut off at the one-minute limit. Ask a follow-up such as “continue” or a narrower question.</div>;
  return null;
}

function Typing() {
  return <span className="typing" aria-label="Writing"><i /><i /><i /></span>;
}

// ---------- sidebar ----------
function Sidebar({ selected, onSelect, open, onClose }) {
  const [filter, setFilter] = useState("");
  const f = filter.trim().toLowerCase();
  const visible = experts.filter((a) =>
    !f || [a.name, a.id, a.title, a.area, a.voice].join(" ").toLowerCase().includes(f));

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="brand">
        <div className="brand-mark">🍋</div>
        <div>
          <div className="brand-name">Experts21</div>
          <div className="brand-sub">Your Peruvian restaurant team</div>
        </div>
        <button className="icon-btn close-side" onClick={onClose} aria-label="Close list">✕</button>
      </div>

      <button className={`team-btn ${selected === TEAM_ID ? "active" : ""}`} onClick={() => onSelect(TEAM_ID)}>
        <Avatar team size={40} />
        <span className="team-text">
          <strong>Ask the whole team</strong>
          <small>{orchestrator.name} (orchestrator) picks the experts and combines their answers</small>
        </span>
      </button>

      <input className="search" placeholder="Search experts…" value={filter} onChange={(e) => setFilter(e.target.value)} />

      <nav className="agent-list">
        {team.areas.filter((area) => area !== "Team Coordination" || visible.some((a) => a.area === area)).map((area) => {
          const list = visible.filter((a) => a.area === area);
          if (!list.length) return null;
          return (
            <section key={area}>
              <h3>{area === "Team Coordination" ? "Team builder" : area}</h3>
              {list.map((a) => (
                <button key={a.id} className={`agent ${selected === a.id ? "active" : ""}`} onClick={() => onSelect(a.id)} title={a.description}>
                  <Avatar agent={a} />
                  <span className="agent-text">
                    <span className="agent-top">
                      <strong>{a.name}</strong>
                      <ModelBadge model={a.model} />
                    </span>
                    <span className="agent-title">{a.title}</span>
                    <span className="agent-voice">{a.voice}</span>
                  </span>
                </button>
              ))}
            </section>
          );
        })}
        {!visible.length && <p className="empty">No expert matches “{filter}”.</p>}
      </nav>
      <footer className="side-foot">
        {agents.length} agents · built {new Date(team.builtAt).toLocaleDateString()}
      </footer>
    </aside>
  );
}

// ---------- chat header ----------
function ChatHeader({ selected, onMenu, onClear, canClear }) {
  const isTeam = selected === TEAM_ID;
  const a = isTeam ? orchestrator : byId[selected];
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [selected]);
  return (
    <header className="chat-head">
      <button className="icon-btn menu" onClick={onMenu} aria-label="Show experts">☰</button>
      <Avatar agent={a} team={isTeam} size={44} />
      <div className="head-text">
        <div className="head-top">
          <h2>{isTeam ? "The whole team" : `${a.name} · ${a.title}`}</h2>
          <ModelBadge model={a.model} />
        </div>
        <p className="head-sub">
          {isTeam
            ? `${a.name} (orchestrator) chooses 2–6 experts, they answer in parallel, and ${a.name} writes one combined answer.`
            : a.voice}
          {" "}
          <button className="link" onClick={() => setMore(!more)}>{more ? "Less" : "More"}</button>
        </p>
        {more && (
          <div className="head-more">
            <p><strong>Working style:</strong> {a.style}</p>
            <p><strong>Job:</strong> {a.description}</p>
            <p><strong>Agent id:</strong> <code>{a.id}</code> · <strong>Brain:</strong> {MODEL_LABEL[a.model]} ({MODEL_HINT[a.model]})</p>
            <p><strong>Skills ({a.skills.length}):</strong> {a.skills.join(", ")}</p>
            <p><strong>Knowledge folder:</strong> {a.knowledgeFiles.join(", ") || "empty"}</p>
          </div>
        )}
      </div>
      {canClear && <button className="ghost-btn" onClick={onClear}>New chat</button>}
    </header>
  );
}

// ---------- messages ----------
function TeamTurn({ m }) {
  const [openExperts, setOpenExperts] = useState(false);
  const stepLabel = {
    plan: `${orchestrator.name} is choosing the experts…`,
    experts: "The experts are working…",
    synth: `${orchestrator.name} is combining the answers…`,
    done: null,
    error: null,
  }[m.step];
  return (
    <div className="msg msg-assistant">
      <Avatar team size={32} />
      <div className="bubble team-bubble">
        {m.plan && (
          <div className="team-plan">
            <button className="plan-toggle" onClick={() => setOpenExperts(!openExperts)}>
              <span>{openExperts ? "▾" : "▸"} {m.experts.length} expert{m.experts.length === 1 ? "" : "s"} consulted</span>
              <span className="chips">
                {m.experts.map((e) => {
                  const a = byId[e.agent];
                  return (
                    <span key={e.agent} className={`chip chip-${e.status}`} title={`${a?.title} — ${e.status}`}>
                      <Avatar agent={a} size={18} /> {a?.name}
                      {e.status === "working" && <Typing />}
                    </span>
                  );
                })}
              </span>
            </button>
            {openExperts && (
              <div className="expert-answers">
                {m.plan.restated && <p className="restated"><strong>Question:</strong> {m.plan.restated}</p>}
                {m.experts.map((e) => {
                  const a = byId[e.agent];
                  return (
                    <details key={e.agent} className="expert-answer">
                      <summary>
                        <Avatar agent={a} size={22} /> <strong>{a?.name}</strong> · {a?.title} <ModelBadge model={a?.model} />
                      </summary>
                      <p className="brief"><strong>Brief from {orchestrator.name}:</strong> {e.brief}</p>
                      {e.text ? <Md>{e.text}</Md> : e.status === "working" ? <Typing /> : null}
                      <StatusNote status={e.status} error={e.error} />
                    </details>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {stepLabel && <div className="step"><Typing /> {stepLabel}</div>}
        {m.text && <Md>{m.text}</Md>}
        <StatusNote status={m.status} error={m.error} />
      </div>
    </div>
  );
}

function Message({ m, agent }) {
  if (m.role === "user") {
    return (
      <div className="msg msg-user">
        <div className="bubble">{m.content}</div>
      </div>
    );
  }
  if (m.kind === "team") return <TeamTurn m={m} />;
  return (
    <div className="msg msg-assistant">
      <Avatar agent={agent} size={32} />
      <div className="bubble">
        {m.content ? <Md>{m.content}</Md> : m.status === "working" ? <Typing /> : null}
        <StatusNote status={m.status} error={m.error} />
      </div>
    </div>
  );
}

// ---------- access code dialog ----------
function AccessDialog({ onSave, onCancel }) {
  const [code, setCode] = useState(getAccessCode());
  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <form className="dialog" onSubmit={(e) => { e.preventDefault(); onSave(code.trim()); }}>
        <h3>Access code</h3>
        <p>This site is protected. Enter the access code you set as <code>APP_ACCESS_CODE</code> in Netlify. It is saved in this browser only.</p>
        <input type="password" autoFocus value={code} onChange={(e) => setCode(e.target.value)} placeholder="Access code" />
        <div className="dialog-actions">
          <button type="button" className="ghost-btn" onClick={onCancel}>Cancel</button>
          <button type="submit" className="send-btn">Save</button>
        </div>
      </form>
    </div>
  );
}

// ---------- app ----------
export default function App() {
  const [selected, setSelected] = useState(() => localStorage.getItem("experts21-selected") || TEAM_ID);
  const [chats, setChats] = useState(loadChats);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [needCode, setNeedCode] = useState(null); // a pending retry function
  const abortRef = useRef(null);
  const endRef = useRef(null);

  const current = (byId[selected] || selected === TEAM_ID) ? selected : TEAM_ID; // fall back if an agent was removed
  const messages = chats[current] || [];
  const agent = current === TEAM_ID ? orchestrator : byId[current];

  useEffect(() => { localStorage.setItem("experts21-selected", current); }, [current]);
  useEffect(() => {
    // Save finished conversations only (not half-streamed ones).
    if (!busy) localStorage.setItem(STORE_KEY, JSON.stringify(chats));
  }, [chats, busy]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages]);

  const starters = useMemo(() => STARTERS[current] || STARTERS.default, [current]);

  // Update the last message of a chat.
  const patchLast = (chatId, fn) =>
    setChats((c) => {
      const list = [...(c[chatId] || [])];
      list[list.length - 1] = fn(list[list.length - 1]);
      return { ...c, [chatId]: list };
    });

  async function sendToAgent(chatId, history, signal) {
    const res = await ask(
      { mode: "agent", agent: chatId, messages: history.map(({ role, content }) => ({ role, content })) },
      { signal, onText: (t) => patchLast(chatId, (m) => ({ ...m, content: t })) },
    );
    patchLast(chatId, (m) => ({ ...m, content: res.text, status: res.status, error: res.error }));
  }

  async function sendToTeam(question, history, signal) {
    const chatId = TEAM_ID;
    const patch = (obj) => patchLast(chatId, (m) => ({ ...m, ...(typeof obj === "function" ? obj(m) : obj) }));

    // Step 1: the orchestrator plans the team.
    const planRes = await ask({ mode: "plan", question, history }, { signal });
    let plan;
    try {
      plan = JSON.parse(planRes.text);
      if (!Array.isArray(plan.experts) || !plan.experts.length) throw new Error("no experts");
    } catch {
      patch({ step: "error", status: "error", error: planRes.error || `${orchestrator.name} could not plan the team. Try again.` });
      return;
    }
    const seen = new Set();
    const chosen = plan.experts
      .filter((e) => byId[e.agent] && e.agent !== "orchestrator" && !seen.has(e.agent) && seen.add(e.agent))
      .slice(0, 6)
      .map((e) => ({ agent: e.agent, brief: e.brief, text: "", status: "working" }));
    patch({ plan, experts: chosen, step: "experts" });

    // Step 2: every expert answers its brief, in parallel.
    const patchExpert = (agentId, obj) =>
      patch((m) => ({ experts: m.experts.map((e) => (e.agent === agentId ? { ...e, ...obj } : e)) }));
    const results = await Promise.all(
      chosen.map(async (e) => {
        const r = await ask(
          { mode: "expert", agent: e.agent, question, brief: e.brief },
          { signal, onText: (t) => patchExpert(e.agent, { text: t }) },
        );
        patchExpert(e.agent, { text: r.text, status: r.status, error: r.error });
        return { agent: e.agent, brief: e.brief, answer: r.text || r.error || "(no answer)", status: r.status };
      }),
    );
    if (signal.aborted) { patch({ step: "error", status: "error", error: "Stopped." }); return; }
    if (!results.some((r) => r.status !== "error")) {
      patch({ step: "error", status: "error", error: results[0]?.answer || "No expert could answer." });
      return;
    }

    // Step 3: the orchestrator combines the answers.
    patch({ step: "synth" });
    const synth = await ask(
      { mode: "synthesize", question, plan: { restated: plan.restated, assumptions: plan.assumptions }, findings: results, history },
      { signal, onText: (t) => patch({ text: t }) },
    );
    patch({ step: "done", text: synth.text, status: synth.status, error: synth.error });
  }

  async function send(textArg) {
    const text = (textArg ?? input).trim();
    if (!text || busy) return;
    const chatId = current;
    const prior = chats[chatId] || [];
    const userMsg = { role: "user", content: text };
    const placeholder = chatId === TEAM_ID
      ? { role: "assistant", kind: "team", step: "plan", experts: [], text: "", status: "working" }
      : { role: "assistant", content: "", status: "working" };

    setInput("");
    setChats((c) => ({ ...c, [chatId]: [...prior, userMsg, placeholder] }));
    setBusy(true);
    setSideOpen(false);
    const controller = new AbortController();
    abortRef.current = controller;

    const run = async () => {
      if (chatId === TEAM_ID) {
        const history = prior
          .filter((m) => m.role === "user" || (m.kind === "team" && m.status === "done"))
          .map((m) => ({ role: m.role, content: m.role === "user" ? m.content : m.text }))
          .slice(-4);
        await sendToTeam(text, history, controller.signal);
      } else {
        // Send only completed turns, so the conversation alternates user/assistant.
        const history = [];
        for (const m of [...prior, userMsg]) {
          if (m.role === "assistant" && (!m.content || m.status === "error")) {
            if (history.at(-1)?.role === "user") history.pop();
            continue;
          }
          if (m.role === history.at(-1)?.role) history.pop();
          history.push(m);
        }
        await sendToAgent(chatId, history, controller.signal);
      }
    };

    try {
      await run();
    } catch (err) {
      if (err instanceof AccessError) {
        // Remove the failed turn and ask for the access code, then retry.
        setChats((c) => ({ ...c, [chatId]: prior }));
        setInput(text);
        setNeedCode(() => () => send(text));
      } else {
        patchLast(chatId, (m) => ({ ...m, status: "error", error: err.message, step: "error" }));
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  const select = (id) => { if (!busy) setSelected(id); setSideOpen(false); };

  return (
    <div className="app">
      <Sidebar selected={current} onSelect={select} open={sideOpen} onClose={() => setSideOpen(false)} />
      {sideOpen && <div className="scrim" onClick={() => setSideOpen(false)} />}

      <main className="chat">
        <ChatHeader
          selected={current}
          onMenu={() => setSideOpen(true)}
          canClear={messages.length > 0 && !busy}
          onClear={() => setChats((c) => ({ ...c, [current]: [] }))}
        />

        <div className="messages">
          {messages.length === 0 && (
            <div className="welcome">
              <Avatar agent={agent} team={current === TEAM_ID} size={64} />
              <h2>{current === TEAM_ID ? "Ask the whole team" : `Ask ${agent.name}`}</h2>
              <p>{current === TEAM_ID ? `${orchestrator.name} brings in the right experts and gives you one combined answer.` : agent.description}</p>
              <div className="starters">
                {starters.map((s) => (
                  <button key={s} onClick={() => send(s)}>{s}</button>
                ))}
              </div>
              <p className="fineprint">Answers are information, not professional advice. Have a licensed professional sign off on legal, tax, insurance and lending decisions. Facts are dated December 2026; re-check fees and rules with the agency.</p>
            </div>
          )}
          {messages.map((m, i) => <Message key={i} m={m} agent={agent} />)}
          <div ref={endRef} />
        </div>

        <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <textarea
            rows={1}
            value={input}
            placeholder={current === TEAM_ID ? "Ask the whole team…" : `Message ${agent.name}…`}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
            }}
          />
          {busy ? (
            <button type="button" className="send-btn stop" onClick={() => abortRef.current?.abort()}>Stop</button>
          ) : (
            <button type="submit" className="send-btn" disabled={!input.trim()}>Send</button>
          )}
        </form>
      </main>

      {needCode && (
        <AccessDialog
          onCancel={() => setNeedCode(null)}
          onSave={(code) => { setAccessCode(code); const retry = needCode; setNeedCode(null); setInput(""); retry(); }}
        />
      )}
    </div>
  );
}
