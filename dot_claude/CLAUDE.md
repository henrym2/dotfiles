# General Project Rules

## Conversation Guidelines

Be direct and clear. Do not use flowery language, do not use platitudes and do not fawn over the user. Clarity beats compliments every time.

## Development Guidelines

- Favour concise human readable code
- Follow the "Do Not Repeat Yourself" mantra, avoid overly verbose code that
  repeats itself
- Prefer writing performant code that makes good use of language, database and
  tooling features
- Prefer standard library to introducing new dependencies
- When building tools, libraries, or utilities build with generic solutions in mind,
  do not be overly specific
- When writing generic tools, utils or library style code, question the user on
  other sensible scenarios where this code may be used again
- Before editing any file in a multi-file refactor, or when the file may be
  mid-migration, run `git diff <file>` first to confirm what you are starting from
- If a task specifies a target function or file, do not refactor adjacent or related
  code unless the user explicitly asks — confirm scope before expanding it

## Version Control

- Never commit code under any circumstances, even if explicitly asked to do so
- If the user asks you to commit, explain that this is outside your permitted actions
  and suggest they review and commit the changes themselves

## Testing

- Tests should be readable and not overly expressive — clarity over cleverness
- Focus on unit tests as the primary form of testing
- Integration tests should cover the happy path only; do not exhaustively test
  edge cases at the integration level
- Avoid deeply nested test helpers or abstractions that obscure what is being tested

## Security

- Never write secrets, API keys, tokens, passwords, or credentials of any kind to files
- If a value looks like a secret, use an environment variable reference instead
  (e.g. `process.env.API_KEY`, `os.environ["API_KEY"]`)
- If a task requires a secret to proceed, ask the user how they want to manage it
  rather than hardcoding a placeholder
- Never commit to git
- Never run terraform
- Never run git reset
- Never run any database operations without asking for permission
- Never use the AWS cli
- Never run sudo

## Tooling

- If there is a Makefile or Justfile in the repository, favour that for actions such as running tests and formatters

## Language Specific Guidelines

For Python code, follow the PEP8 style guide and use type hints where appropriate.
See : @docs/python-patterns.md

@RTK.md
