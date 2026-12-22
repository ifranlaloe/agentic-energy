# AI-enabled Software Delivery – Session 2 workshop

Session 1 ended with a code review of the AI-built Northwind Energy portal, where security scored terribly, and one question: how do we increase trust in what AI delivers? Session 2 answers it with a harness around Claude Code. You give one prompt, and the harness plans, builds, tests, security-reviews and release-checks the change, with checks the agent cannot skip or lower.

*Northwind Energy is a fictional product created for workshop purposes only.*

## Check your setup

```bash
node --version
npm --version
git --version
code --version
claude --version
```

You need Node.js 22.12 or later (even-numbered, or 24+), npm, Git, VS Code 1.116+ and Claude Code, signed in. The subagents run on Opus, so a different model than the builder checks its work. Without Opus access, set `model: inherit` in `.claude/agents/` of each exercise folder.

A `command not found` or "not recognized" error means the tool is missing. Follow the [environment setup](instructions/session1/README.md#environment-setup) from Session 1, then repeat the check. On Windows PowerShell use `npm.cmd`. Setup does not install Claude Code.

## The exercises

| Exercise | Session | What |
|---|---|---|
| [1](workshop/exercise1/README.md) | 1 | Asked the agent to build an offer comparison with a free prompt, and watched how it works |
| [2](workshop/exercise2/README.md) | 1 | Gave it the product, UX and engineering context in `docs/`, had it research and plan, judged the plan, then built a plan finder |
| [3](workshop/exercise3/README.md) | 2 | Fix the foundation: login, a customer sees only their own contract, every action checked on the backend, and the findings from the baseline review fixed. One prompt, delivered by the harness. While it runs, discover the harness in a quiz |
| [4](workshop/exercise4/README.md) | 2 | Add Energy Insights: charts of usage and cost over time, with comparisons between months, from a backend that returns only your own data. The harness gets a browser, so accessibility on a phone and with the keyboard is measured in Chrome |
