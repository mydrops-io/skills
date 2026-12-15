import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";

const file = (name) => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const skill = file("skills/mydrops-find/SKILL.md");
const snippet = file("docs/agents-md-snippet.md").split("```markdown")[1].split("```")[0];

for (const [name, text] of [["mydrops-find", skill], ["project snippet", snippet]]) {
  it(`${name} checks source quality and limits follow-up searches`, () => {
    for (const field of ["get_context", "ask", "fetch", "get_library", "read_status", "capture_quality", "shared_topic"]) {
      assert.ok(text.includes("`" + field + "`"), `missing ${field}`);
    }
    assert.match(text, /retry once|try once more/i);
    assert.doesNotMatch(text, /nothing in the library answers|up to five times|stop at about five/i);
  });
}

it("describes the same follow-up for MCP tools and the CLI", () => {
  assert.match(skill, /`list_drops`[^\n]*`ls --category/);
  assert.match(skill, /`ls --tag/);
  assert.match(skill, /title alone/i);
  assert.match(skill, /quote.{0,50}booking/i);
  for (const path of ["README.md", "skills/mydrops-find/README.md", "skills/mydrops-find/SKILL.md"]) {
    assert.doesNotMatch(file(path), /(?:top|best|all) matches in full/i, path);
  }
});
