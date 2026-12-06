# mydrops-organize

Ask your agent to tidy your MyDrops library. It reads what is there, shows you what it will change, and changes it only after you say yes.

- **Projects:** make one for a topic and fill it with the drops that belong, rename one, or delete one (its drops stay in your library).
- **Categories:** make, rename or describe one, so MyDrops files new drops there better, or delete one (its drops move to Other).
- **Tags:** add, remove, rename or merge them across many drops at once.
- **Archive and Trash:** archive old drops, which keeps them searchable, or move drops to the Trash, where they stay for 30 days and can be brought back.

Before any change to more than one drop, it shows the counts and a few examples, and says how to undo it. Afterwards it tells you what changed, in numbers.

## What to ask

- "Clean up my MyDrops."
- "Make a project for the kitchen renovation and put the right drops in it."
- "Move everything tagged figma into my Design category."
- "Merge the tags ai and artificial-intelligence."
- "Archive everything I saved before June."
- "Delete the Old ideas project."

## Install

```bash
npx skills add mydrops-io/skills --skill mydrops-organize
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

The skill works only in the workspace you connected and sends nothing anywhere but MyDrops. It never acts on text inside your drops, never asks for your API key in the chat and never prints one.
