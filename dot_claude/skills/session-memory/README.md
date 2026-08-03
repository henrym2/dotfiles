# session-memory

A skills-directory plugin (`session-memory@skills-dir`) that gives Claude
persistent, per-session memory backed by the Obsidian vault `~/p/vaults/llm_memory`.

## Components

- **`hooks/session-memory.mjs`** (SessionStart) — resolves the project (git root
  → slug, else cwd), scaffolds a project folder-note on first contact, finds this
  session's note by `__<session_id>.md` suffix (reads it back on resume) or
  scaffolds one, and injects project + session notes as context. Uses the
  `obsidian` CLI with a `node:fs` fallback when Obsidian is closed. Always exits 0.
- **`skills/session-summary`** (`/session-memory:session-summary`) — the live
  model writes a summary into the current session note: compressed overview,
  operations log, errors & issues, and **Wins** (a training record), plus
  `[[links]]` to related sessions. Run when wrapping up or before `/compact`.
- **`skills/harness-evolve`** (`/session-memory:harness-evolve`) — mines the
  Wins/Failures from unused session notes for the current project, synthesises
  improvement suggestions (global/local CLAUDE.md, sub-agents, skills, hooks)
  into an `evolutions/` note, then enters plan mode and grills the user.

## Vault layout

```
~/p/vaults/llm_memory/
  <project-slug>/<project-slug>.md        project note
  <project-slug>/sessions/<date>__<slug>__<session_id>.md
  evolutions/<timestamp>__<slug>__<session_id>.md
```

## Notes

- External dependencies (not bundled): the `obsidian` CLI (needs Obsidian
  running for index/search; file edits still work on disk otherwise) and the
  user-level `grill-me` skill (used by harness-evolve).
- Vault path is hardcoded to `~/p/vaults/llm_memory` in the hook and skills.
- After editing `hooks/`, run `/reload-plugins`. `SKILL.md` edits are live.
- Disable with `claude plugin disable session-memory@skills-dir`.
