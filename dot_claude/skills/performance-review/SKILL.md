---
name: performance-review
description: Review either - The current diff and blast radius OR Current codebase for performance issues at the code, logic and persistence level. Produce a formatted output for the user to review or store for future reference.
---

# Performance Review

## Before Review

Analyse the current diff/plan if available OR existing codebase along with existing architecture and data models.

## Review Content

Focus on application performance review of:

- Inefficient algorithms in the current language
- Poor data structure usage in the current language
- Unoptimised SQL queries
- Badly structured tables
- Poor data modelling
- N+1 query problems
- Memory or performance issues in AWS Lambda environments

## Language

"Cleverness" and "Pandering" language is not appreciated at all, be blunt, direct and move more towards straight forward and readable steps - Bulletpoints and paragraphs are appreciated.

## output

Return the output in markdown formatted format. Ensure that Issues are given;

- A Title
- A severity
- A description
- A code example
- One or more potential solutions
- An example of a potential solution
