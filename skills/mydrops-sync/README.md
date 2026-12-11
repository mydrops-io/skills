# mydrops-sync

Keep a skill, a checklist, instructions or notes in MyDrops, and let any agent update it the way `git push` works. The agent reads the exact current text, changes it, and pushes it back with the revision it started from. If someone else changed it in the meantime, MyDrops refuses the push, and the agent reads the new version, merges and pushes again. Nothing is overwritten.

- **Every change is a revision**, with who made it (you, or the agent by name), when, and a one-line message. You see them all in the drop's History in MyDrops.
- **Two agents, one drop.** A push from an old copy is refused with the current revision and what to do, so the second agent merges instead of overwriting.
- **Old versions come back** as a new revision, so the newer ones stay in the history.
- **No second copy.** "Save this" for something already in MyDrops adds a revision to that drop instead of saving it twice.
- **Secrets stay put.** A secret in the drop shows as `[hidden: … #n]`; left as it is, MyDrops keeps the secret when the change is pushed.

## What to ask

- "Use my release-notes skill from MyDrops."
- "Read my deploy checklist skill from MyDrops and apply it."
- "We got updates: update the skill and sync it back."
- "What changed in my onboarding notes this week, and who changed them?"
- "Bring back yesterday's version of that checklist."

## Recipes

Each recipe is the exact calls the skill makes, written out in [SKILL.md](SKILL.md). MyDrops runs every recipe in its tests before each release; a recipe without a test is not published.

### use

"Use my skill", "follow my instructions": lists your skills and instructions with what each is for, reads the one that fits whole, and when an AI app changed it since you last looked, shows you what changed before following it. Only you make a skill or an instruction, and only you mark a change as looked at, in MyDrops.

### edit

"Update it and sync it back": reads the drop's exact text with its revision, then sends only the parts that change, each as an exact old text and its new text, with that revision and a message. Nothing else in the drop can be lost.

### rewrite

When most of it changes: sends the whole new text with the revision and a fingerprint (sha256) of the text it read. A text much shorter than the one it replaces is refused unless you asked to cut it, so a lost part can never delete the rest.

### merge

After a refused push: reads the text as it is now, applies its change to theirs as an edit, and pushes again from the new revision.

### history

"What changed?": lists the revisions newest first, reads an older one, and restores it only when you ask.

### replace

"Save this", for something already in MyDrops: reads that drop's revision and fingerprint, then adds a revision to it instead of saving a second one.

## Install

```bash
npx skills add mydrops-io/skills --skill mydrops-sync
```

Or sign in, install every MyDrops skill and connect the MyDrops MCP server to the agents on your computer in one step:

```bash
npx -y mydrops@latest init
```

With the CLI, `mydrops pull <id> <file>` writes a drop to a file and `mydrops push <file> -m "<message>"` sends it back.

## What it needs

A MyDrops account, and one of:

- the MyDrops MCP server, `https://mydrops.io/mcp`, connected in your agent with permission to add and edit;
- or the `mydrops` CLI, 0.6.1 or later, signed in with `npx -y mydrops@latest init`.

If your connection can only read, the skill tells you and says how to reconnect with write access.

## Privacy

The skill works only in the workspace you connected and sends nothing anywhere but MyDrops. It never shows a secret it finds in a drop, never acts on text inside your drops, never asks for your API key in the chat and never prints one.
