// The recipes in each SKILL.md, read the way the MyDrops tests run them.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

import { extractRecipes, placeholders, recipeProblems } from "./recipes.mjs";

function repo(files) {
  const dir = mkdtempSync(path.join(tmpdir(), "md-recipes-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return dir;
}

const FIND = [
  "# Find",
  "",
  "<!-- recipe: find -->",
  "1. `get_library` `{}` (CLI: `library --json`)",
  '2. `search` `{"query": "<the person\'s key words>", "limit": 10}` (CLI: `search "<the person\'s key words>" --limit 10 --json`)',
  '3. `fetch` `{"id": "<id of the best result>"}` and read `text`.',
  "<!-- /recipe -->",
  "",
  "Outside a recipe `search` `{\"query\": \"x\"}` is prose, not a step.",
  "",
].join("\n");

describe("extractRecipes", () => {
  it("reads each recipe's steps in order: the tool, its JSON input and the CLI line", () => {
    const dir = repo({ "skills/mydrops-find/SKILL.md": FIND });
    assert.deepEqual(extractRecipes(dir), [
      {
        skill: "mydrops-find",
        name: "find",
        steps: [
          { tool: "get_library", args: {}, cli: "library --json" },
          {
            tool: "search",
            args: { query: "<the person's key words>", limit: 10 },
            cli: "search \"<the person's key words>\" --limit 10 --json",
          },
          { tool: "fetch", args: { id: "<id of the best result>" }, cli: null },
        ],
      },
    ]);
  });

  it("reads a step that reads an MCP resource: its address and the CLI line, no tool", () => {
    const text = "<!-- recipe: bring-back -->\n1. Read the resource `mydrops://resurface` (CLI: `resurface --json`): the picks.\n2. `fetch` `{\"id\": \"<id of a pick>\"}`\n<!-- /recipe -->\n";
    const dir = repo({ "skills/mydrops-find/SKILL.md": text });
    assert.deepEqual(extractRecipes(dir)[0].steps, [
      { resource: "mydrops://resurface", cli: "resurface --json" },
      { tool: "fetch", args: { id: "<id of a pick>" }, cli: null },
    ]);
  });

  it("reads recipes from every skill, sorted by skill then by place in the file", () => {
    const save = "<!-- recipe: save -->\n1. `save` `{\"url\": \"<the link>\"}`\n<!-- /recipe -->\n<!-- recipe: write-back -->\n1. `save` `{\"text\": \"<what was learned>\"}`\n<!-- /recipe -->\n";
    const dir = repo({ "skills/mydrops-save/SKILL.md": save, "skills/mydrops-find/SKILL.md": FIND });
    assert.deepEqual(
      extractRecipes(dir).map((r) => `${r.skill}/${r.name}`),
      ["mydrops-find/find", "mydrops-save/save", "mydrops-save/write-back"],
    );
  });
});

describe("placeholders", () => {
  it("lists every <...> value in a step's input, nested ones too, once each", () => {
    assert.deepEqual(
      placeholders({ query: "<words>", items: [{ url: "<a link>", idempotency_key: "<a new key>" }, { url: "<a link>" }], limit: 5 }),
      ["<words>", "<a link>", "<a new key>"],
    );
  });
});

describe("recipeProblems", () => {
  const TOOLS = ["get_library", "search", "fetch", "save"];

  it("passes well-formed recipes", () => {
    const dir = repo({ "skills/mydrops-find/SKILL.md": FIND });
    assert.deepEqual(recipeProblems(dir, { tools: TOOLS }), []);
  });

  it("names a step whose input is not JSON", () => {
    const dir = repo({ "skills/mydrops-find/SKILL.md": "<!-- recipe: find -->\n1. `search` `{ query: words }`\n<!-- /recipe -->\n" });
    assert.match(recipeProblems(dir, { tools: TOOLS }).join("\n"), /mydrops-find\/find step 1: the input is not JSON/);
  });

  it("names a tool MyDrops does not have", () => {
    const dir = repo({ "skills/mydrops-find/SKILL.md": "<!-- recipe: find -->\n1. `find_by_url` `{}`\n<!-- /recipe -->\n" });
    assert.match(recipeProblems(dir, { tools: TOOLS }).join("\n"), /mydrops-find\/find step 1: no tool "find_by_url"/);
  });

  it("names a resource MyDrops does not serve", () => {
    const dir = repo({ "skills/mydrops-find/SKILL.md": "<!-- recipe: find -->\n1. Read the resource `mydrops://everything`\n<!-- /recipe -->\n" });
    assert.match(recipeProblems(dir, { tools: TOOLS }).join("\n"), /mydrops-find\/find step 1: no resource "mydrops:\/\/everything"/);
  });

  it("refuses an empty recipe, an unclosed one and a name used twice", () => {
    const dir = repo({
      "skills/mydrops-find/SKILL.md": "<!-- recipe: find -->\nno steps\n<!-- /recipe -->\n<!-- recipe: look-back -->\n1. `get_library` `{}`\n",
      "skills/mydrops-save/SKILL.md": "<!-- recipe: find -->\n1. `get_library` `{}`\n<!-- /recipe -->\n",
    });
    const out = recipeProblems(dir, { tools: TOOLS }).join("\n");
    assert.match(out, /mydrops-find\/find: no steps/);
    assert.match(out, /mydrops-find\/look-back: no <!-- \/recipe --> closes it/);
    assert.match(out, /recipe "find" is in more than one skill/);
  });

  it("requires recipes.json to match the SKILL.md files, so the tests run what is published", () => {
    const dir = repo({ "skills/mydrops-find/SKILL.md": FIND });
    assert.match(recipeProblems(dir, { tools: TOOLS, lock: true }).join("\n"), /recipes\.json is missing/);
    writeFileSync(path.join(dir, "recipes.json"), JSON.stringify({ recipes: [] }));
    assert.match(recipeProblems(dir, { tools: TOOLS, lock: true }).join("\n"), /recipes\.json is out of date/);
  });
});
