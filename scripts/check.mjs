#!/usr/bin/env node
// Checks that every skill in skills/ is well formed and listed. CI runs it on every push.
//   node scripts/check.mjs
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { recipeProblems } from "./recipes.mjs";

const MAX_DESCRIPTION = 1024;
// Names no skill here may use: a generic name would replace another MyDrops skill of that name.
const RESERVED = new Set(["mydrops"]);
const PREFIX = "mydrops-";
// Names with the prefix that are not skills: the GitHub org and the MCP package.
const NOT_SKILLS = new Set(["mydrops-io", "mydrops-mcp"]);

/** A one-line YAML scalar without its quotes ('' inside single quotes is one '). */
function scalar(raw) {
  if (/^'.*'$/.test(raw)) return raw.slice(1, -1).replace(/''/g, "'");
  if (/^".*"$/.test(raw)) return raw.slice(1, -1).replace(/\\"/g, '"');
  return raw;
}

/**
 * The YAML frontmatter's top-level keys and metadata.version, read without a YAML library.
 * `unquoted` lists the keys whose plain value holds ": ", which YAML refuses to parse.
 */
function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const out = { unquoted: [] };
  let inMeta = false;
  for (const line of m[1].split(/\r?\n/)) {
    const top = line.match(/^([a-zA-Z_-]+):\s*(.*)$/);
    if (top) {
      inMeta = top[1] === "metadata";
      out[top[1]] = scalar(top[2]);
      if (!/^["']/.test(top[2]) && top[2].includes(": ")) out.unquoted.push(top[1]);
      continue;
    }
    const nested = line.match(/^\s+version:\s*(.*)$/);
    if (inMeta && nested) out.version = nested[1].replace(/^["']|["']$/g, "");
  }
  return out;
}

function markdownFiles(dir, base = dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) markdownFiles(full, base, out);
    else if (name.endsWith(".md")) out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out;
}

/** The skill names in a repository tree (paths ending in <name>/SKILL.md), sorted, once each. */
export function skillNames(paths) {
  const names = paths.map((p) => p.match(/(?:^|\/)([^/]+)\/SKILL\.md$/)?.[1]).filter(Boolean);
  return [...new Set(names)].sort();
}

/**
 * Every problem in the repository at dir, as one line each; empty when it is well formed.
 * `taken` maps another repository (owner/name) to the skill names it installs.
 */
export function checkRepo(dir, { taken = {} } = {}) {
  const problems = [];
  const skillsDir = path.join(dir, "skills");
  const rootReadme = existsSync(path.join(dir, "README.md")) ? readFileSync(path.join(dir, "README.md"), "utf8") : "";
  const skills = existsSync(skillsDir) ? readdirSync(skillsDir).filter((n) => statSync(path.join(skillsDir, n)).isDirectory()) : [];
  for (const name of skills) {
    const file = path.join(skillsDir, name, "SKILL.md");
    if (!existsSync(file)) {
      problems.push(`${name}: no SKILL.md`);
      continue;
    }
    const fm = frontmatter(readFileSync(file, "utf8"));
    if (!fm) {
      problems.push(`${name}: SKILL.md has no frontmatter`);
      continue;
    }
    if (fm.name !== name) problems.push(`${name}: name "${fm.name}" does not match its folder "${name}"`);
    // Installers replace a skill folder of the same name, so a shared name deletes the other skill.
    if (!name.startsWith(PREFIX)) problems.push(`${name}: the name must start with "${PREFIX}"`);
    if (RESERVED.has(name)) problems.push(`${name}: the name is reserved, so a skill here cannot replace another MyDrops skill of that name`);
    for (const [other, names] of Object.entries(taken)) if (names.includes(name)) problems.push(`${name}: the name is taken by a skill in ${other}`);
    for (const key of fm.unquoted) problems.push(`${name}: ${key} has ": " in it, so it must be quoted`);
    if (!fm.description) problems.push(`${name}: no description`);
    else if (fm.description.length > MAX_DESCRIPTION) problems.push(`${name}: description is ${fm.description.length} characters, over ${MAX_DESCRIPTION}`);
    if (!fm.version) problems.push(`${name}: no metadata.version`);
    if (!existsSync(path.join(skillsDir, name, "README.md"))) problems.push(`${name}: no README.md`);
    if (!rootReadme.includes(`skills/${name}/`)) problems.push(`${name}: not listed in the root README`);
  }
  problems.push(...recipeProblems(dir, { lock: true }));
  // The snippet people paste into AGENTS.md or CLAUDE.md names skills; each must be one here.
  const snippet = path.join(dir, "docs", "agents-md-snippet.md");
  if (existsSync(snippet)) {
    const named = new Set(readFileSync(snippet, "utf8").match(/\bmydrops-[a-z]+(?:-[a-z]+)*\b/g) ?? []);
    for (const name of named) if (!skills.includes(name) && !NOT_SKILLS.has(name)) problems.push(`docs/agents-md-snippet.md: names ${name}, which is not a skill here`);
  }
  for (const f of markdownFiles(dir)) if (readFileSync(path.join(dir, f), "utf8").includes("—")) problems.push(`${f}: em dash`);
  return problems;
}

/** The skill names in a public GitHub repository's default branch. */
async function githubSkillNames(repo) {
  const headers = { Accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
  const res = await fetch(`https://api.github.com/repos/${repo}/git/trees/HEAD?recursive=1`, { headers });
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${repo}`);
  const body = await res.json();
  return skillNames(body.tree.map((t) => t.path));
}

//   node scripts/check.mjs --against mydrops-io/mcp
// also fails on a skill name those repositories already install.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const at = process.argv.indexOf("--against");
  const taken = {};
  if (at > 0) for (const repo of process.argv.slice(at + 1)) taken[repo] = await githubSkillNames(repo);
  const problems = checkRepo(dir, { taken });
  for (const p of problems) console.error(p);
  if (problems.length) process.exit(1);
  console.log("All skills are well formed and listed.");
}
