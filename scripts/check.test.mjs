// The repository check CI runs: every skill folder is well formed and listed.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

import { checkRepo, skillNames } from "./check.mjs";

const skill = (name, extra = "") => `---\nname: ${name}\ndescription: Find what the person saved and answer from it. Use when someone asks what they saved about a topic.\nmetadata:\n  version: "0.1.0"\n${extra}---\n\n# ${name}\n`;

function repo(files) {
  const dir = mkdtempSync(path.join(tmpdir(), "md-check-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return dir;
}

const readme = (...names) => `# skills\n\n| Skill | Does |\n| --- | --- |\n${names.map((n) => `| [\`${n}\`](skills/${n}/) | x |`).join("\n")}\n`;

describe("checkRepo", () => {
  it("passes a well-formed repository", () => {
    const dir = repo({ "README.md": readme("mydrops-find"), "skills/mydrops-find/SKILL.md": skill("mydrops-find"), "skills/mydrops-find/README.md": "# mydrops-find\n" });
    assert.deepEqual(checkRepo(dir), []);
  });

  it("requires the frontmatter name to match the folder", () => {
    const dir = repo({ "README.md": readme("mydrops-find"), "skills/mydrops-find/SKILL.md": skill("find"), "skills/mydrops-find/README.md": "x" });
    assert.match(checkRepo(dir).join("\n"), /name "find" does not match its folder "mydrops-find"/);
  });

  it("requires a description and a version", () => {
    const dir = repo({ "README.md": readme("a-b"), "skills/a-b/SKILL.md": "---\nname: a-b\n---\n# a\n", "skills/a-b/README.md": "x" });
    const out = checkRepo(dir).join("\n");
    assert.match(out, /a-b: no description/);
    assert.match(out, /a-b: no metadata.version/);
  });

  it("requires each skill to have a README and a row in the root README", () => {
    const dir = repo({ "README.md": readme(), "skills/a-b/SKILL.md": skill("a-b") });
    const out = checkRepo(dir).join("\n");
    assert.match(out, /a-b: no README.md/);
    assert.match(out, /a-b: not listed in the root README/);
  });

  it("rejects em dashes in any Markdown file a person reads", () => {
    const dir = repo({ "README.md": readme("a-b") + "\nFast — and simple.\n", "skills/a-b/SKILL.md": skill("a-b"), "skills/a-b/README.md": "x" });
    assert.match(checkRepo(dir).join("\n"), /README.md: em dash/);
  });

  it("rejects the bare name mydrops, which is reserved", () => {
    const dir = repo({ "README.md": readme("mydrops"), "skills/mydrops/SKILL.md": skill("mydrops"), "skills/mydrops/README.md": "x" });
    assert.match(checkRepo(dir).join("\n"), /mydrops: the name is reserved/);
  });

  it("requires every skill name to start with mydrops-, so it cannot collide with someone else's skill", () => {
    const dir = repo({ "README.md": readme("find-saved"), "skills/find-saved/SKILL.md": skill("find-saved"), "skills/find-saved/README.md": "x" });
    assert.match(checkRepo(dir).join("\n"), /find-saved: the name must start with "mydrops-"/);
  });

  it("rejects a name another MyDrops repository already installs", () => {
    const dir = repo({ "README.md": readme("mydrops-find"), "skills/mydrops-find/SKILL.md": skill("mydrops-find"), "skills/mydrops-find/README.md": "x" });
    assert.deepEqual(checkRepo(dir, { taken: { "mydrops-io/mcp": ["mydrops-find"] } }), ["mydrops-find: the name is taken by a skill in mydrops-io/mcp"]);
  });

  it("rejects an unquoted description with ': ' in it, which YAML cannot parse and installers skip", () => {
    const bad = `---\nname: mydrops-a\ndescription: Save one link: its title and tags.\nmetadata:\n  version: "0.1.0"\n---\n`;
    const dir = repo({ "README.md": readme("mydrops-a"), "skills/mydrops-a/SKILL.md": bad, "skills/mydrops-a/README.md": "x" });
    assert.match(checkRepo(dir).join("\n"), /mydrops-a: description has ": " in it, so it must be quoted/);
  });

  it("accepts a quoted description with ': ' in it, and reads it without the quotes", () => {
    const good = `---\nname: mydrops-a\ndescription: 'Save one link: its title, and the person''s own tags.'\nmetadata:\n  version: "0.1.0"\n---\n`;
    const dir = repo({ "README.md": readme("mydrops-a"), "skills/mydrops-a/SKILL.md": good, "skills/mydrops-a/README.md": "x" });
    assert.deepEqual(checkRepo(dir), []);
  });

  it("rejects a description over 1,024 characters", () => {
    const long = "x".repeat(1100);
    const dir = repo({ "README.md": readme("a-b"), "skills/a-b/SKILL.md": `---\nname: a-b\ndescription: ${long}\nmetadata:\n  version: "0.1.0"\n---\n`, "skills/a-b/README.md": "x" });
    assert.match(checkRepo(dir).join("\n"), /a-b: description is 1100 characters/);
  });
});

describe("checkRepo and the recipes", () => {
  const find = (body) => skill("mydrops-find") + body;
  const files = (body) => ({ "README.md": readme("mydrops-find"), "skills/mydrops-find/SKILL.md": find(body), "skills/mydrops-find/README.md": "x" });

  it("reports a recipe step that names a tool MyDrops does not have", () => {
    const dir = repo(files("<!-- recipe: find -->\n1. `find_by_url` `{}`\n<!-- /recipe -->\n"));
    assert.match(checkRepo(dir).join("\n"), /mydrops-find\/find step 1: no tool "find_by_url"/);
  });

  it("requires recipes.json once a skill has a recipe, and passes when it is current", () => {
    const dir = repo(files("<!-- recipe: find -->\n1. `search` `{\"query\": \"<words>\"}`\n<!-- /recipe -->\n"));
    assert.match(checkRepo(dir).join("\n"), /recipes\.json is missing/);
    const recipes = [{ skill: "mydrops-find", name: "find", steps: [{ tool: "search", args: { query: "<words>" }, cli: null }] }];
    writeFileSync(path.join(dir, "recipes.json"), `${JSON.stringify({ recipes }, null, 2)}\n`);
    assert.deepEqual(checkRepo(dir), []);
  });
});

describe("checkRepo and the AGENTS.md snippet", () => {
  const files = (snippet) => ({ "README.md": readme("mydrops-find"), "skills/mydrops-find/SKILL.md": skill("mydrops-find"), "skills/mydrops-find/README.md": "x", "docs/agents-md-snippet.md": snippet });

  it("passes a snippet that names only skills in this repository", () => {
    assert.deepEqual(checkRepo(repo(files("Run `npx skills add mydrops-io/skills`, or `npx -y mydrops-mcp`. Use `mydrops-find` first.\n"))), []);
  });

  it("names a skill the snippet mentions that this repository does not have", () => {
    const out = checkRepo(repo(files("Use `mydrops-find`, then `mydrops-remember`.\n"))).join("\n");
    assert.match(out, /docs\/agents-md-snippet\.md: names mydrops-remember, which is not a skill here/);
  });
});

describe("skillNames", () => {
  it("reads the skill names in a repository tree, once each", () => {
    const tree = ["README.md", "mydrops/SKILL.md", "skills/mydrops/SKILL.md", ".agents/skills/mydrops/SKILL.md", "skills/mydrops/references/a.md", "skills/other/SKILL.md"];
    assert.deepEqual(skillNames(tree), ["mydrops", "other"]);
  });
});
