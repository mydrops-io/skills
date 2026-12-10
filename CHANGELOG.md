# Changelog

## 0.2.0 (09/12/2026)

- Recipes: each skill now lists the exact calls it makes for each job, in order, with the CLI line beside each. `mydrops-find` has find, look back on a week, what's new since the last check, and related drops. `mydrops-save` has save a link, save several in one call, and save what you learned. MyDrops runs every recipe in its tests before each release, and `recipes.json` lists them all.
- `docs/agents-md-snippet.md`: a block for a repository's AGENTS.md or CLAUDE.md that tells coding agents to search MyDrops before a task and save what they learned after it.
- Several links are saved in one `save` call with `items`, each with its own key.
- Read status: a save that MyDrops is still reading answers `read_status: pending` with `read_expected_by` and `read_check`. The save recipe looks once more after that time and reports how the page was read. `mydrops-find` says when a drop it answers from was only partly read, paywalled, redirected or a parked domain.
- `mydrops-organize` no longer archives: MyDrops has no archive. "Clean up" sorts into projects, categories and tags, and drops go to the Trash only when the person asks; they can be brought back for as long as the workspace's plan keeps them.
- Each skill names the others in its first lines.
- The check also fails on a recipe step that is not JSON, a tool MyDrops does not have, an out-of-date `recipes.json`, or a snippet that names a skill this repository does not have.

## 0.1.0 (06/12/2026)

- `mydrops-find`: searches the library with the person's words and the filters they imply, reads the best matches in full and answers from them, with a link to each drop.
- `mydrops-save`: saves research as clean Markdown, links, notes and local files as drops, filed in the library's own category and project with tags and a searchable title, without saving twice on a retry.
- `mydrops-organize`: makes and changes projects, categories and tags, and moves, archives and trashes drops in batches, always after a preview and a yes.
- Every skill uses the MyDrops MCP tools when the agent has them, and the `mydrops` CLI with `--json` otherwise.
- Plugin manifests for Claude Code, Cursor and Codex, and a check that CI runs on every push, including the real skills installer.
