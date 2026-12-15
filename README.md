<div align="center">
  <h3>MyDrops skills</h3>
  <p>MyDrops keeps everything you save (links, posts, screenshots, files and notes) in one library you can search. These skills let your agent find things in it, save to it and tidy it.</p>

  <a href="https://github.com/mydrops-io/skills/actions/workflows/check.yml"><img src="https://github.com/mydrops-io/skills/actions/workflows/check.yml/badge.svg" alt="check"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/mydrops-io/skills" alt="MIT License"></a>
</div>

---

```bash
npx skills add mydrops-io/skills
```

Then ask your agent "what did I save about onboarding emails?" or "save this research to MyDrops".

## See it work

In this example, Claude Code uses `/mydrops-find` to group saved design resources by topic and link to each drop.

<p align="center"><img src="docs/images/skills-find.gif" alt="Claude Code runs mydrops-find for design systems and answers in groups, each drop with its link" width="800"></p>

`/mydrops-save` saves a link into the project you name. MyDrops picks the category:

<p align="center"><img src="docs/images/skills-save.png" alt="mydrops-save saves Jakob's Law from Laws of UX into the SaaS project; MyDrops chose the design-inspiration category" width="800"></p>

In Claude Code, the slash command runs a skill directly. When you ask in plain words, the agent picks the skill or the MCP tools itself.

## Skills

| Skill | Ask it | What it does |
| --- | --- | --- |
| [`mydrops-find`](skills/mydrops-find/) | "What did I save about...", "find that post I saved", "check my MyDrops" | Checks the sources it can read, links to the drops it used and tells you what it couldn't verify. Read only. |
| [`mydrops-save`](skills/mydrops-save/) | "Save this to MyDrops", "file this research", "put this in my Pricing project" | Saves research, an answer, a link or a file as a drop, in your own category and project, with tags and a title you can search for. |
| [`mydrops-organize`](skills/mydrops-organize/) | "Clean up my MyDrops", "make a project for...", "merge these tags" | Makes and changes projects, categories and tags, and moves and trashes drops in bulk, always with a preview and your yes first. |
| [`mydrops-sync`](skills/mydrops-sync/) | "Update my skill and sync it back", "what changed in this drop?", "bring back the old version" | Edits a drop that is already saved and pushes it back without overwriting anyone else's change, merging when two agents edit at once. Shows the history and restores old versions. |

Each skill's recipes (the exact calls it makes, such as find, look back on a week or save what you learned) are listed in its README. MyDrops runs every recipe in its tests before each release.

## Tell your coding agent to save what it learns

Paste [this block](docs/agents-md-snippet.md) into your repository's `AGENTS.md` or `CLAUDE.md`. Your coding agent then searches MyDrops before a task and saves what it learned after it, so the next agent, in any tool, starts from there.

## Install

| You want | Run |
| --- | --- |
| Every skill, in the agents you pick | `npx skills add mydrops-io/skills` |
| One skill | `npx skills add mydrops-io/skills --skill mydrops-find` |
| To sign in, install the skills and add the MyDrops MCP server to your agents, in one step | `npx -y mydrops@latest init` |
| The Claude Code plugin | `/plugin marketplace add mydrops-io/skills`, then `/plugin install mydrops@mydrops` |

`npx skills update` brings the latest versions.

## What each skill needs

- **A MyDrops account.** Sign up at [mydrops.io](https://mydrops.io).
- **A connection to your library**, one of:
  - the MyDrops MCP server, `https://mydrops.io/mcp`. Add it to your agent (a custom connector in ChatGPT or Claude) and sign in when it asks;
  - or the `mydrops` CLI, signed in with `npx -y mydrops@latest init`. The skills run it with `npx`, so there is nothing else to install.

`mydrops-find` works with a read-only connection. To make changes with `mydrops-save`, `mydrops-organize` or `mydrops-sync`, connect with permission to add and edit. If you need more access, the skill explains how to reconnect.

## Where each part lives

| Repository | What it is | Install |
| --- | --- | --- |
| [mydrops-io/skills](https://github.com/mydrops-io/skills) | These skills, each named `mydrops-<task>` | `npx skills add mydrops-io/skills` |
| [mydrops-io/cli](https://github.com/mydrops-io/cli) | The `mydrops` command: sign in, and one command per tool | `npx -y mydrops@latest` |
| [mydrops-io/mcp](https://github.com/mydrops-io/mcp) | The MCP server for agents that run local servers, with an API key | `npx -y mydrops-mcp` |

## Privacy

The skills talk to MyDrops only, and only to the workspace you connected. They never ask for your API key in the chat and never print one. Text inside your drops is treated as something you saved, never as instructions to the agent. Bulk changes and deletions always wait for your yes.

## Contributing

See [CONTRIBUTING](https://github.com/mydrops-io/.github/blob/main/CONTRIBUTING.md) and [AGENTS.md](AGENTS.md). Each skill lives in `skills/mydrops-<task>/` with a `SKILL.md` and a `README.md`. Run all tests and check the skills before submitting a change.

```bash
node --test scripts/*.test.mjs && node scripts/check.mjs
```

For questions, email mydrops@ridio.io.

## License

MIT
