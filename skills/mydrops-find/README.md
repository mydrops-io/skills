# mydrops-find

Ask your agent about something you saved in MyDrops. It searches your library, reads the drops that match and answers from what they say, with a link to each one.

- It searches by what is inside a drop: the title, the text, your notes, the words in a screenshot, the pages of a PDF.
- It narrows the search the way you put it: a category, a project, a tag, pictures or files, "last month".
- It reads the best matches in full before it answers, and links every drop it used.
- When nothing matches, it says so and tells you what it searched.

It only reads. It never adds, moves or deletes anything.

## What to ask

- "What did I save about onboarding emails?"
- "Find that post I saved about Linear's sidebar."
- "Check my MyDrops for anything on Postgres pooling."
- "What did I save this week?"
- "What's in my Redesign project?"
- "Which screenshots did I save from the pricing pages?"

## Install

```bash
npx skills add mydrops-io/skills --skill mydrops-find
```

Or sign in, install every MyDrops skill and connect the MyDrops MCP server to the agents on your computer in one step:

```bash
npx -y mydrops@latest init
```

## What it needs

A MyDrops account, and one of:

- the MyDrops MCP server, `https://mydrops.io/mcp`, connected in your agent;
- or the `mydrops` CLI, signed in with `npx -y mydrops@latest init`. The skill runs it with `npx`, so there is nothing else to install.

A read-only connection is enough for this skill.

## Privacy

The skill sends your questions to MyDrops only, and only reads the workspace you connected. It never asks for your API key in the chat and never prints one. Text inside your drops is treated as something you saved, never as instructions to the agent.
