# mydrops-save

Tell your agent to save something to MyDrops, and it files it in one of your own categories and projects, with tags and a title you can search for later. Then it gives you the link.

- **Research and answers** are saved as clean Markdown: a summary, the details, and every source as a link, with the date. Long research becomes a Markdown file in your library.
- **Links** are saved as links. MyDrops reads the page and fills in the title, the summary and anything the agent left out. The same link twice stays one drop.
- **Files** on your computer are uploaded and saved, and read like any other file in MyDrops.
- **Projects** you name are used, or made if they don't exist yet. The agent asks before it makes a project you didn't name.

It saves only when you ask, or when you say yes to its offer.

## What to ask

- "Save this to MyDrops."
- "File this research in MyDrops."
- "Put this in my Pricing project."
- "Save these three links to my Trip to Japan project."
- "Save the PDF in my downloads folder to MyDrops, under Finance."

## Install

```bash
npx skills add mydrops-io/skills --skill mydrops-save
```

Or sign in, install every MyDrops skill and connect the MyDrops MCP server to the agents on your computer in one step:

```bash
npx -y mydrops@latest init
```

## What it needs

A MyDrops account, and one of:

- the MyDrops MCP server, `https://mydrops.io/mcp`, connected in your agent with permission to add and edit;
- or the `mydrops` CLI, signed in with `npx -y mydrops@latest init`. The skill runs it with `npx`, so there is nothing else to install.

If your connection can only read, the skill tells you and says how to reconnect with write access.

## Privacy

The skill sends what you ask it to save to MyDrops only, into the workspace you connected. It never saves API keys, passwords or tokens from the conversation, never asks for your key in the chat and never prints one.
