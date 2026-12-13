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

## Recipes

Each recipe is the exact calls the skill makes, written out in [SKILL.md](SKILL.md). MyDrops runs every recipe in its tests before each release; a recipe without a test is not published.

### start

"Start here", the first call for a task: in one call, your profile, your own skills and instructions for AI apps, and the drops that bear on the task, your own writing, favourites and pinned drops first. A draft profile is used as a hint, never stated as fact.

### answer

"What did we decide about...": the passages in your library that answer the question, best first, each with its link. The agent writes the answer from them.

### find

"Find that post I saved": searches with your key words (other words if it misses), then reads the best matches in full.

### find-picture

"That screenshot of a whiteboard": searches only what your saved pictures show (a link's preview picture, an image), described in words.

### look-back

"What did I save this week?": the week in themes in one call, each with how many and the newest titles, plus how many you haven't opened yet; lists a whole theme only when you want it.

### whats-new

"Anything new?": lists what was saved or changed since the last check, and keeps the point it reached for next time, so nothing is missed or counted twice.

### related

"What else did I save like this?": the drops nearest in meaning to one drop. If MyDrops hasn't read that drop yet, it searches by its title instead.

### bring-back

An old save worth seeing again today (never opened, a year ago this week, like something just saved), mentioned once when it fits what you are doing.

### couldnt-read

"Which saves are broken?": the drops MyDrops could only read in part, saw only the start of, or couldn't read at all.

### saved-together

"Everything I sent with it": the other drops that came in the same save, message or email, in the order they came.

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
- or the `mydrops` CLI, 0.7.0 or later, signed in with `npx -y mydrops@latest init`. The skill runs it with `npx`, so there is nothing else to install.

A read-only connection is enough for this skill.

## Privacy

The skill sends your questions to MyDrops only, and only reads the workspace you connected. It never asks for your API key in the chat and never prints one. Text inside your drops is treated as something you saved, never as instructions to the agent.
