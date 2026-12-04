# Experts21 web app: talk to your experts

A small website for chatting with the 27-agent Peruvian restaurant expert team:

- **Sidebar:** every agent, with their first name, job title, personality (voice and working style) and brain (Opus, Sonnet or Haiku), grouped by area. You can search the list.
- **Chat window:** you talk to one expert at a time. Each expert has its own conversation, and conversations are saved in your browser.
- **Ask the whole team:** sends your question to Marco, the `orchestrator`. The team answers in three steps:
  1. Marco picks 2–6 experts and writes a brief for each one.
  2. The experts answer at the same time.
  3. Marco combines their answers into one answer.

  You can open each expert's own answer under the combined answer.

## How it works

| Part | Where | What it does |
|---|---|---|
| Build step | `scripts/build-team.mjs` | Runs before every build and reads the expert team from this repository (see below). Writes the public list of agents for the website, plus a server-only file with each agent's full instructions. |
| Website | `src/` (React + Vite) | The sidebar and chat. It only calls `/api/ask`. It never sees the API key or the agents' full instructions. |
| Netlify Function | `netlify/functions/ask.mjs` | The only code that calls the Claude API. It reads the key from the `ANTHROPIC_API_KEY` environment variable and streams the answer back to the browser. |
| Netlify settings | `../netlify.toml` (repository root) | Tells Netlify where the app is and how to build it, so you don't need to change any settings by hand. |

The build step reads these files:
- `.claude/agents/*.md`: each agent's instructions, personality and model.
- `.claude/skills/*/SKILL.md`: the skills each agent preloads.
- `knowledge/<agent>/`: each agent's knowledge folder.
- `docs/` (`README.md`, `01`–`08`, `deliverables/`): the research pack.
- `CLAUDE.md`: the area each agent belongs to.

**Updating the experts:** to change what an expert knows, commit the change to GitHub. For example, add a document to `knowledge/peruvian-executive-chef/` or edit an agent file. Netlify rebuilds the site automatically and the expert uses the new information right away. You don't need to change anything in `web/`.

**Which Claude model each brain uses:**

| Brain in the agent file | Claude model | Agents |
|---|---|---|
| `opus` | `claude-opus-5-5` | Strategy, legal, finance and the orchestrator |
| `sonnet` | `claude-sonnet-5-5` | Most specialists |
| `haiku` | `claude-haiku-5-5` | Leo and Rafael (fast, simple lookups) |

You can change these with the optional `MODEL_OPUS`, `MODEL_SONNET` and `MODEL_HAIKU` environment variables in Netlify.

## Deploy to Netlify, step by step

You need:
- A free [Netlify](https://app.netlify.com/signup) account. Sign up with GitHub, which makes step 2 easier.
- A Claude API key from the [Claude Console](https://platform.claude.com/). Each question is billed to that account (see **Costs** below).

### 1. Get your Claude API key

1. Sign in at [platform.claude.com](https://platform.claude.com/).
2. Go to **API Keys → Create Key**. Name it `experts21-netlify`.
3. Copy the key. It starts with `sk-ant-`. Keep it private, and never paste it into a file in this repository.
4. Under **Billing**, add credit and set a monthly spend limit. For example, $20 is a safe limit while you try it out.

### 2. Create the site on Netlify

1. In Netlify, choose **Add new project → Import an existing project → GitHub**.
2. Allow Netlify to access your GitHub account, then pick the **Experts21** repository.
3. Netlify reads `netlify.toml` and fills in the build settings for you. Check that they say:
   - **Base directory:** `web`
   - **Build command:** `npm run build`
   - **Publish directory:** `web/dist`
   - **Functions directory:** `web/netlify/functions`
4. **Branch to deploy:** `main`.

### 3. Add the environment variables (before the first deploy)

On the same page, click **Add environment variables**. You can also do this later under **Project configuration → Environment variables**.

| Key | Value | Required? |
|---|---|---|
| `ANTHROPIC_API_KEY` | Your `sk-ant-...` key from step 1. Mark it **Contains secret values**. | **Yes** |
| `APP_ACCESS_CODE` | A password you choose, e.g. `lima-ceviche-2027`. | **Strongly recommended** (see the note below) |

**Why set `APP_ACCESS_CODE`:** without it, anyone who finds your site's address can ask questions, and those questions are billed to your API key. With it, the site asks for the code once, and each browser remembers it. Share the code only with people you trust.

### 4. Deploy

1. Click **Deploy**.
2. The build takes about a minute. The log should show a line like `Team built: 27 agents, 42 skills, 10 research files`.
3. Netlify gives you an address like `https://something-random.netlify.app`. You can rename it under **Project configuration → Change project name**.

If you added or changed an environment variable after the first deploy, redeploy so the function picks it up: **Deploys → Trigger deploy → Deploy project**.

### 5. Try it

1. Open your site and enter the access code if it asks for one.
2. Click **Grace** and ask: *What food safety rules do we need for ceviche?*
3. Click **Ask the whole team** and ask: *Should my first restaurant be fast-casual or full-service, and where?*

## Run it on your own computer (optional)

You need Node.js 20 or newer and the Netlify CLI. The plain `npm run dev` command only serves the website; it doesn't run the function. Use `netlify dev` to run both.

```bash
npm install -g netlify-cli
```

```bash
cd web
```

```bash
npm install
```

macOS / Linux:

```bash
export ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

Windows PowerShell:

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-your-key-here"
```

Then start the site from the repository root, the folder that contains `netlify.toml`:

```bash
cd ..
```

```bash
netlify dev
```

Open the address it prints, usually `http://localhost:8888`.

### Checks

Build the site (this also runs the team build step):

```bash
npm run build
```

Test the function offline. It needs no key and no Netlify account. With a real `ANTHROPIC_API_KEY` set, it also asks Leo one short question:

```bash
npm run test:function
```

## Limits and costs

- **One minute per step.** Netlify stops a streaming function after 60 seconds, so:
  - Every request is one Claude call, and the experts are asked to keep answers to about 700 words.
  - For the whole team, each of the three steps has its own minute.
  - If an answer is cut off, the chat says so. Ask "continue" or a narrower question.
- **No tools on the website.** In Claude Code, the agents can read files, search the web and save deliverables. On the website they can't do any of that, because their knowledge folder and the research pack are already built into their instructions. For research that needs the web, or for saving deliverables, use Claude Code (`claude --agent orchestrator`).
- **Costs are estimates; check current prices in the Claude Console:**
  - Each agent's instructions are about 10–15K tokens.
  - Prompt caching makes follow-up questions within 5 minutes much cheaper.
  - A typical single-expert answer costs a few cents.
  - A whole-team answer calls 4–8 models and costs more.
  - Set a spend limit in the Console.
- **Refusals:** for Opus 5.5 and Sonnet 5.5 the function turns on Claude's server-side fallback (`fallbacks: "default"`). If a safety check declines a request, Claude retries it on a fallback model.
- **Privacy:**
  - Conversations are saved only in your browser's local storage. **New chat** clears the conversation with the selected expert.
  - The site is marked `noindex`, so search engines don't list it.

## Troubleshooting

| What you see | Fix |
|---|---|
| "ANTHROPIC_API_KEY is not set" | Add the variable in Netlify (step 3), then **Trigger deploy**. |
| "The Claude API key … is invalid" | Copy the key again from the Claude Console, update the variable, then redeploy. |
| "Access code needed" or the code box keeps coming back | The code must exactly match `APP_ACCESS_CODE` in Netlify, including capital letters. |
| "The /api/ask function was not found" | You opened `npm run dev` or `vite preview`. Use `netlify dev`, or use the deployed site. |
| "This answer was cut off at the one-minute limit" | Ask "continue", or ask a narrower question. |
| The build fails at "Team built" | An agent or skill file is malformed. Run `python3 scripts/validate_team.py` from the repository root. |
