# Ask Grace from the command line (Claude Agent SDK)

`ask-grace.mjs` is a small Node.js script built on the [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview). It works in four steps:
1. It loads **Grace**, the `food-safety-specialist`, from `../.claude/agents/food-safety-specialist.md`.
2. It adds her preloaded skills from `../.claude/skills/` and everything in her knowledge folder, `../knowledge/food-safety-specialist/`.
3. It sends her the question you type.
4. It prints her answer.

Grace runs as the session's main agent, the same as `claude --agent food-safety-specialist`. So the text you see is her own answer, not a summary of it.

The script is **read-only**. Grace can read project files and search the web, but she cannot write files or run commands.

## Requirements

- **Node.js 18.14 or newer.** Check with `node --version`.
- **An Anthropic API key** from the [Claude Console](https://platform.claude.com/).
  - Each question is billed to that API account.
  - Grace runs on Sonnet.
- **Nothing else:** the SDK installs its own copy of Claude Code.

## 1. Install

Run these from the project root, the `Experts21` folder:

```bash
cd sdk
```

```bash
npm install
```

## 2. Set your API key

macOS / Linux (bash or zsh):

```bash
export ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

Windows PowerShell:

```powershell
$env:ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

This sets the key for the current terminal window only. Never commit your key to the repository.

## 3. Ask Grace a question

```bash
node ask-grace.mjs "What food safety rules do we need for ceviche?"
```

The same command through npm:

```bash
npm run ask -- "What temperature must rotisserie chicken reach and how do we hold it?"
```

## Check the setup without spending API credit

```bash
node ask-grace.mjs --dry-run "Any question"
```

The dry run makes no model call. It checks three things:
- **Loading:** it loads Grace's agent file, her 8 skills and her knowledge folder, and prints a summary.
- **SDK check:** it starts an SDK session without sending a message, and checks that the SDK lists `food-safety-specialist` with the right model.
- **API key:** it shows whether `ANTHROPIC_API_KEY` is set.

Expected output (shortened):

```
Dry run: Grace loaded, no question sent to the model.
  name          : food-safety-specialist
  persona       : Grace
  model         : sonnet
  skills        : research-pack-reader, report-and-memo-writing, florida-licensing-navigation, food-safety-haccp, ...
  knowledge     : knowledge/food-safety-specialist/README.md
  SDK check     : OK — the SDK session lists food-safety-specialist (model sonnet) among 34 agents
```

## How it works

| Step | Where |
|---|---|
| **Parse the agent file.** Reads `name`, `description`, `model`, `tools` and `skills` from the frontmatter, and uses the body as Grace's system prompt. | `loadGrace()` |
| **Add her skills.** Appends each skill in her `skills:` list (from `.claude/skills/<name>/SKILL.md`) to the prompt. | `loadGrace()` |
| **Add her knowledge folder.** Appends every `.md`, `.txt` or `.csv` file in `knowledge/food-safety-specialist/` to the prompt. | `loadGrace()` |
| **Pass Grace to the SDK.** Passes her definition with the `agents` option and makes her the main agent with `agent: "food-safety-specialist"`. Also sets `settingSources: ["project"]` (which loads `CLAUDE.md`), read-only tools and `permissionMode: "dontAsk"`. | `main()` |
| **Print the answer.** Prints the final `result` message. | `main()` |

Notes:
- **New knowledge files are picked up automatically.** Add a file to `knowledge/food-safety-specialist/` and it is used on the next run.
- **Agent file changes are picked up too.** If someone edits `.claude/agents/food-safety-specialist.md`, for example to change her model, the script uses the change on the next run.

## Troubleshooting

- **`ANTHROPIC_API_KEY is not set`:** run step 2 in the same terminal window where you run the script.
- **`Cannot find package '@anthropic-ai/claude-agent-sdk'`:** run `npm install` inside `sdk/`.
- **`SDK check: FAILED` or a timeout:** run `npm install` again so the SDK's platform-specific Claude Code binary is installed. Then retry the dry run.
