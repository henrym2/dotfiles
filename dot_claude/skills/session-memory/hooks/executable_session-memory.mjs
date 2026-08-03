#!/usr/bin/env node
// SessionStart hook: per-session memory in the Obsidian vault `llm_memory`.
// Resume -> read the session's file back; new session -> scaffold one.
// First contact with a project -> scaffold a project folder-note.
// Primary interface is the `obsidian` CLI (live index + linkage); falls back
// to direct file I/O when Obsidian isn't running. Always exits 0 — a memory
// hook must never block a session.
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, basename } from "node:path";

const VAULT = "llm_memory";
const VAULT_DIR = join(homedir(), "p", "vaults", VAULT);
let CLI_OK = false;
try {
  CLI_OK = /\S/.test(cli(["vault", "info=name"]));
} catch {
  CLI_OK = false;
}

// --- vault ops: try the CLI, fall back to fs. The CLI exits 0 even on error,
// so success is judged by stdout, not exit code. ---
function cli(args) {
  // returns stdout string, or throws if the CLI itself is unreachable
  return execFileSync("obsidian", [`vault=${VAULT}`, ...args], {
    encoding: "utf-8",
    timeout: 8000,
    stdio: ["ignore", "pipe", "ignore"],
  });
}

const isErr = (s) => /^Error:/m.test(s || "");

function readNote(path) {
  if (CLI_OK) {
    try {
      const o = cli(["read", `path=${path}`]);
      if (!isErr(o)) return o;
    } catch {}
  }
  const fp = join(VAULT_DIR, path);
  return existsSync(fp) ? readFileSync(fp, "utf-8") : null;
}
function noteExists(path) {
  if (CLI_OK) {
    try {
      return !isErr(cli(["file", `path=${path}`]));
    } catch {}
  }
  return existsSync(join(VAULT_DIR, path));
}
function createNote(path, content) {
  if (CLI_OK) {
    // CLI converts the two-char sequence \n into newlines.
    try {
      cli([
        "create",
        `path=${path}`,
        `content=${content.replace(/\n/g, "\\n")}`,
      ]);
      return;
    } catch {}
  }
  const fp = join(VAULT_DIR, path);
  mkdirSync(join(fp, ".."), { recursive: true });
  writeFileSync(fp, content);
}
function listSessions(folder) {
  if (CLI_OK) {
    try {
      return cli(["files", `folder=${folder}`])
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
    } catch {}
  }
  const dir = join(VAULT_DIR, folder);
  return existsSync(dir) ? readdirSync(dir).map((f) => `${folder}/${f}`) : [];
}

function main() {
  const raw = readFileSync(0, "utf-8");
  const { session_id, cwd, source = "startup" } = JSON.parse(raw || "{}");
  if (!session_id || !cwd) return;

  // Project root: git toplevel if available, else cwd.
  let root = cwd;
  try {
    root =
      execFileSync("git", ["-C", cwd, "rev-parse", "--show-toplevel"], {
        encoding: "utf-8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() || cwd;
  } catch {}
  const slug =
    basename(root)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "untitled";
  const today = new Date().toISOString().slice(0, 10);

  // Project folder-note (created once per project).
  const projPath = `${slug}/${slug}.md`;
  if (!noteExists(projPath)) {
    const guides = ["CLAUDE.md", "AGENTS.md"].filter((g) =>
      existsSync(join(root, g)),
    );
    const guideLines = guides.length
      ? guides
          .map((g) => `- See \`${join(root, g)}\` for project guidelines.`)
          .join("\n")
      : "- No CLAUDE.md / AGENTS.md found in the project root.";
    createNote(
      projPath,
      `---
type: project
project: ${slug}
root_dir: ${root}
created: ${today}
---
# ${slug}

- **Root directory:** \`${root}\`

## Guidelines
${guideLines}

## Sessions
<!-- session notes link back here via [[${slug}]] -->
`,
    );
  }

  // Session note: find by session_id suffix (resume-safe), else scaffold.
  const sessFolder = `${slug}/sessions`;
  const existing = listSessions(sessFolder).find((p) =>
    p.endsWith(`__${session_id}.md`),
  );
  let sessPath, sessBody;
  if (existing) {
    sessPath = existing;
    sessBody = readNote(existing) || "";
  } else {
    sessPath = `${sessFolder}/${today}__${slug}__${session_id}.md`;
    sessBody = `---
type: session
session_id: ${session_id}
project: ${slug}
root_dir: ${root}
created: ${today}
source: ${source}
---
# Session ${today} — ${slug}

## Overview
- **Project:** [[${slug}]]
- **Root directory:** \`${root}\`

## References
<!-- similar past sessions — populated by the prompt-aware hook -->

## Operations
### Compressed overview
<!-- maintained by the compaction hook -->

### Operations log
<!-- changes made and their effects -->

### Errors & issues
<!-- harness errors encountered -->

### Wins
<!-- training record: operational pathways that worked — efficient tool calls, search shortcuts, token-saving sequences -->
`;
    createNote(sessPath, sessBody);
  }

  const projBody = readNote(projPath) || "";
  const verb = existing
    ? "Resumed — prior context below"
    : "New session note created";
  const context = `# Session memory (Obsidian vault \`${VAULT}\`)
${verb}. Project slug: \`${slug}\`. Session note: \`${sessPath}\`.
When wrapping up this session — or before a manual \`/compact\` — run the \`session-memory:session-summary\` skill to record a summary into this note.

## Project note (${projPath})
${projBody}
## Session note (${sessPath})
${sessBody}`;

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "SessionStart",
        additionalContext: context,
      },
    }),
  );
}

try {
  main();
} catch {}
process.exit(0);
