---
name: harness-evolve
description: Mine the Wins and Failures from unused llm_memory session notes across all projects (or one scoped project), synthesise improvement suggestions (global/local CLAUDE.md, new sub-agents, skills, hooks), write them to a combined evolutions note, then enter plan mode and grill the user to finalise an agreed plan. Manually invoked with /harness-evolve [project-slug].
---

# Harness evolve

Mine accumulated session learnings across **all projects** and turn them into
concrete, prioritised improvements to how Claude operates. Manual only.

Vault root: `~/p/vaults/llm_memory`.

## 1. Resolve session folders

- Sessions folders: `~/p/vaults/llm_memory/*/sessions/`.
- **Default: analyse every project's sessions together** — the strongest signal is
  recurring patterns that show up across repos.
- If the invocation passed a project slug (`/harness-evolve <slug>`), scope to that
  single folder (`~/p/vaults/llm_memory/<slug>/sessions/`) instead.

## 2. Find unused sessions

- List the session notes: `~/p/vaults/llm_memory/*/sessions/*.md` (Glob, or
  `obsidian vault=llm_memory files folder=*/sessions`).
- Read every existing `~/p/vaults/llm_memory/evolutions/*.md` and collect all
  `[[…]]` link targets → the **already-evolved** set.
- **Unused** = a session note that is (a) not in the evolved set, and (b) has real
  `### Wins` / `### Errors & issues` content (skip ones still holding only the
  `<!-- … -->` placeholders — they get picked up after they're summarised).
- If there are **no** unused sessions, tell the user and stop.
- If there are **more than ~20**, tell the user the count and confirm before continuing.

## 3. Collect the signal

Read each unused note and pull its `### Wins` and `### Errors & issues` content.
Keep track of which notes you read — they become the analysed/backlinked set.

- With many notes (all-projects runs), fan out **parallel `Explore` agents grouped by
  project**, each returning the verbatim Wins/Errors bullets — keeps main context lean.

## 4. Synthesise suggestions (five categories)

Compress the wins/failures into concrete improvements. Every suggestion must be
traceable to the win/failure that motivated it — no generic advice. Prioritise
patterns that recur **across multiple projects**. The global categories (1, 3, 4, 5)
aggregate across all projects; the local category (2) must be **grouped per-project**
with the project slug + root_dir, since those findings apply to different repos.
Categories:

1. **Global CLAUDE.md** — edits/additions to `~/.claude/CLAUDE.md`.
2. **Local CLAUDE.md / AGENTS.md** — for the project root (`<project>/CLAUDE.md` or `AGENTS.md`).
3. **New sub-agents** — `~/.claude/agents/<name>.md` (or project `.claude/agents/<name>.md`).
   Optimise for minimum tokens, maximum result: propose `model: haiku` first, and
   only `sonnet` when haiku genuinely won't do (say why). Give the proposed
   frontmatter sketch: `name`, `description`, `model`, and a tight `tools` list.
4. **New skills** — `~/.claude/skills/<name>/SKILL.md` (name + description + purpose).
5. **New hooks** — the event (`SessionStart`/`PreToolUse`/etc.), what it does, and
   that it registers in `~/.claude/settings.json`.

A category with nothing worth suggesting: say "No suggestions" — don't pad.

## 5. Write the evolution note

Get a timestamp: `date +%Y-%m-%dT%H%M%S`. Use the **Write** tool (clean multiline)
to create `~/p/vaults/llm_memory/evolutions/<timestamp>__<slug>__<session_id>.md`.
For an all-projects run `<slug>` is `all`; for a scoped run it's the project slug.

```markdown
---
type: evolution
project: <slug>            # "all" for a combined run
projects: [<slug>, ...]    # every project slug whose sessions were analysed
session_id: <current-session-id>
created: <timestamp>
sessions_analyzed: <count>
---

# Evolution <timestamp> — <slug>

## Analyzed sessions

<!-- backlinks here mark these sessions as evolved; they're excluded from future runs -->

- [[<session-note-filename-without-.md>]]
- ...

## Source signal

### Wins (aggregated)

- ...

### Failures (aggregated)

- ...

## Suggestions

### 1. Global CLAUDE.md

- ...

### 2. Local CLAUDE.md / AGENTS.md

#### <project-slug> (`<root_dir>`)

- ...

### 3. New sub-agents (haiku-first)

- ...

### 4. New skills

- ...

### 5. New hooks

- ...

## Decisions

<!-- filled during grilling: accept / reject / defer + priority per suggestion -->
```

The `## Analyzed sessions` `[[wikilinks]]` are the marker — they make these
sessions show as backlinked/evolved and exclude them from future runs.

## 6. Enter plan mode and grill

1. Call `EnterPlanMode`.
2. Run the `grill-me` skill: ask the user 3–10 blunt questions about the
   suggestions — priority, feasibility, maintainability, token cost, whether each
   is worth doing. Explore the codebase to answer your own questions where you can.
3. Record the outcome of each suggestion (accept / reject / defer, with priority)
   into the `## Decisions` section of the evolution note (Edit tool).

## 7. Stop

Do **not** implement the suggestions in this run. The finalised, agreed plan
lives in the evolution note for a later implementation session. Tell the user the
note path and which items were accepted vs deferred.

## Notes

- Read/Glob/Write/Edit tools for vault files (offline-safe); `obsidian` CLI only
  if you want index-based listing. Don't push large content through `obsidian create`.
- Be blunt and concrete (the `grill-me` style): bullet points, no pandering.
