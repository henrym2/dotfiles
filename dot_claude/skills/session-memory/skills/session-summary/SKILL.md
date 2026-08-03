---
name: session-summary
description: Write a summary of the current session into its llm_memory Obsidian note — what was done, files changed, errors, and reusable wins — plus links to related sessions. Use when wrapping up or ending a session, summarizing the session, saving session memory, or before running /compact. Invoke directly with /session-summary.
---

# Session summary

Record a short, useful summary of **this session** into its `llm_memory`
session note, so a future Claude can read it for context and self-improvement.
You write it from your own context — do not re-read the transcript.

## 1. Locate the session note

The SessionStart hook injected a line near the start of this session:
`Session note: \`<slug>/sessions/<date>**<slug>**<id>.md\``. Use that path.

Real file path = `~/p/vaults/llm_memory/<that path>`.

If it isn't in context, derive it: slug = basename of
`git -C <cwd> rev-parse --show-toplevel` (lowercased, non-alphanumerics → `-`),
else the cwd basename. Then list with
`obsidian vault=llm_memory files folder=<slug>/sessions` and pick this session's
note (most recent / matching id). If the folder is empty, the hook hasn't run for
this session — tell the user and stop.

## 2. Read it

`Read` the real file path to get the current scaffold and any prior content.

## 3. Fill the Operations sections (Edit tool, surgical)

Replace each placeholder `<!-- ... -->` comment with content. Preserve the
frontmatter and all headings. On a re-run, **overwrite** the existing body of
each section — do not append duplicates. Keep it short and sweet; it's a memory
aid, not a transcript.

- `### Compressed overview` — 2–4 sentences: the task and what happened, written
  for a future Claude bootstrapping context cold.
- `### Operations log` — bullets: meaningful changes made and their effect. Name
  the files (e.g. `` `~/.claude/hooks/x.mjs` — added Y ``).
- `### Errors & issues` — problems hit: harness errors, rejected/blocked tool
  calls, dead-end approaches and _why_ they failed.
- `### Wins` — the **training record**. Operational pathways that worked well and
  are worth repeating: efficient tool calls, search shortcuts, command/flag
  combos, token-saving sequences. Be concrete — name the tool/command and why it
  was efficient (these get mined to improve the harness itself). Not vague praise.

## 4. References (links to related sessions)

Find sibling sessions in the same project and add `[[wikilinks]]` under
`## References` (exclude the current note). Use the note's filename (no `.md`) as
the link target; alias it with a short title.

- Recent siblings: `obsidian vault=llm_memory files folder=<slug>/sessions`
- Topically similar: `obsidian vault=llm_memory search:context query="<key terms or session title>" path=<slug>/sessions format=json`

If there are no other sessions, leave the placeholder comment as-is.

## 5. Ask the user for additional information

Ask the user for a free-form input for both Wins and Failures as
experienced by the user. Record these values in the Wins / Errors & Issues sections

## Notes

- Use Read/Edit for the file (clean multiline edits). Use the `obsidian` CLI only
  for linkage discovery (`files`, `search:context`) — don't push large content
  through `obsidian create`.
- The vault may not be open in Obsidian; the file edits still work on disk and
  sync later. `search:context`/`files` need Obsidian running — if they error,
  skip the similarity links and just use recent siblings (or skip References).
