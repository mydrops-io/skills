#!/usr/bin/env node
// The recipes in each SKILL.md: the exact MCP calls a skill tells the agent to make, in order.
// MyDrops' own test suite runs every recipe in recipes.json against a test copy of MyDrops, so a
// recipe without a test is not published.
//
// A recipe in a SKILL.md:
//   <!-- recipe: look-back -->
//   1. `list_drops` `{"saved_after": "<7 days ago, YYYY-MM-DD>"}` (CLI: `ls --after <7 days ago, YYYY-MM-DD> --json`)
//   <!-- /recipe -->
// Each step is a tool name and its input as JSON on one line. A value written "<...>" is filled in
// by the agent (and by the test) from what the person said or an earlier step's answer. A step can
// also read an MCP resource instead: "1. Read the resource `mydrops://resurface` (CLI: ...)".
//
//   node scripts/recipes.mjs           prints the recipes as JSON
//   node scripts/recipes.mjs --write   rewrites recipes.json
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OPEN = /^<!-- recipe: ([a-z0-9-]+) -->\s*$/;
const CLOSE = /^<!-- \/recipe -->\s*$/;
const STEP = /`([a-z_]+)` `(\{.*?\})`/;
const CLI = /\(CLI: `([^`]+)`/;
const RESOURCE = /\bRead the resource `([a-z]+:\/\/[a-z0-9/-]+)`/;

/** Each recipe in one SKILL.md's text, with what is wrong with it. */
function parse(skill, text) {
  const recipes = [];
  const problems = [];
  let open = null;
  for (const line of text.split(/\r?\n/)) {
    const start = line.match(OPEN);
    if (start) {
      if (open) problems.push(`${skill}/${open.name}: no <!-- /recipe --> closes it`);
      open = { skill, name: start[1], steps: [] };
      recipes.push(open);
      continue;
    }
    if (!open) continue;
    if (CLOSE.test(line)) {
      open = null;
      continue;
    }
    const resource = line.match(RESOURCE);
    if (resource) {
      open.steps.push({ resource: resource[1], cli: line.match(CLI)?.[1] ?? null });
      continue;
    }
    const step = line.match(STEP);
    if (!step) continue;
    let args;
    try {
      args = JSON.parse(step[2]);
    } catch {
      problems.push(`${skill}/${open.name} step ${open.steps.length + 1}: the input is not JSON: ${step[2]}`);
      args = null;
    }
    open.steps.push({ tool: step[1], args, cli: line.match(CLI)?.[1] ?? null });
  }
  if (open) problems.push(`${skill}/${open.name}: no <!-- /recipe --> closes it`);
  return { recipes, problems };
}

function readAll(dir) {
  const skillsDir = path.join(dir, "skills");
  const names = existsSync(skillsDir)
    ? readdirSync(skillsDir).filter((n) => statSync(path.join(skillsDir, n)).isDirectory()).sort()
    : [];
  const recipes = [];
  const problems = [];
  for (const name of names) {
    const file = path.join(skillsDir, name, "SKILL.md");
    if (!existsSync(file)) continue;
    const out = parse(name, readFileSync(file, "utf8"));
    recipes.push(...out.recipes);
    problems.push(...out.problems);
  }
  return { recipes, problems };
}

/** Every recipe in the repository at dir, by skill, in the order each SKILL.md gives them. */
export function extractRecipes(dir) {
  return readAll(dir).recipes;
}

/** The "<...>" values in a step's input, in order, once each. */
export function placeholders(value, out = []) {
  if (typeof value === "string") {
    if (/^<.+>$/.test(value) && !out.includes(value)) out.push(value);
  } else if (Array.isArray(value)) {
    for (const v of value) placeholders(v, out);
  } else if (value && typeof value === "object") {
    for (const v of Object.values(value)) placeholders(v, out);
  }
  return out;
}

/** The MyDrops tools, as tools/list names them. */
export const MYDROPS_TOOLS = [
  "search", "fetch", "list_drops", "related", "get_library", "save", "upload_file", "update_drops",
  "delete_drops", "manage_projects", "manage_categories", "list_colors", "create_color", "list_views",
  "edit_drop", "history", "restore_revision", "get_profile", "digest", "get_context", "ask",
];

/** The MyDrops MCP resources a step may read, as resources/list names them. */
export const MYDROPS_RESOURCES = ["mydrops://resurface"];

const lockText = (recipes) => `${JSON.stringify({ recipes }, null, 2)}\n`;

/**
 * What is wrong with the recipes at dir, one line each. `tools` is the MyDrops tool names;
 * `lock` also checks that recipes.json matches the SKILL.md files.
 */
export function recipeProblems(dir, { tools = MYDROPS_TOOLS, resources = MYDROPS_RESOURCES, lock = false } = {}) {
  const { recipes, problems } = readAll(dir);
  const seen = new Map();
  for (const r of recipes) {
    if (seen.has(r.name) && seen.get(r.name) !== r.skill) problems.push(`recipe "${r.name}" is in more than one skill`);
    seen.set(r.name, r.skill);
    if (!r.steps.length) problems.push(`${r.skill}/${r.name}: no steps`);
    r.steps.forEach((s, i) => {
      if (s.resource !== undefined) {
        if (!resources.includes(s.resource)) problems.push(`${r.skill}/${r.name} step ${i + 1}: no resource "${s.resource}"`);
      } else if (!tools.includes(s.tool)) problems.push(`${r.skill}/${r.name} step ${i + 1}: no tool "${s.tool}"`);
    });
  }
  const file = path.join(dir, "recipes.json");
  if (lock && (recipes.length || existsSync(file))) {
    if (!existsSync(file)) problems.push("recipes.json is missing: run node scripts/recipes.mjs --write");
    else if (readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== lockText(recipes))
      problems.push("recipes.json is out of date: run node scripts/recipes.mjs --write, then the MyDrops recipe tests");
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const recipes = extractRecipes(dir);
  if (process.argv.includes("--write")) {
    writeFileSync(path.join(dir, "recipes.json"), lockText(recipes));
    console.log(`Wrote ${recipes.length} recipes to recipes.json.`);
  } else {
    process.stdout.write(lockText(recipes));
  }
}
