---
title: Derive
line: A trainer for data-structure theory, covering the NeetCode 150 interview problems
language: JavaScript
status: working
updated: 2026-11-02
featured: false
keywords: [javascript, neetcode, algorithms, data, structures, visualization, trainer, spaced, repetition]
numbers:
  - value: "150"
    caption: problems covered
  - value: "17"
    caption: units
  - value: "4"
    caption: exercise types
summary: Single-file HTML trainer for the NeetCode 150 with spaced repetition and step-through visualizations recorded from real algorithm runs.
---

## What it is

Runs on desktop and mobile with no build step or server. Units 1–16 follow the NeetCode 150 topics at 5 exercises per lesson; unit 17 strips problem names and asks you to pick the technique along with its time and space complexity.

Exercises come in four types: spot the pattern, fill the gap, trace the code, and find the bug. Wrong answers cost one of five hearts, XP and daily streaks track progress, and missed cards return the same day, then at 1, 3, 7, and 14 days.

## Keeping it correct

An automated test suite verifies coverage of all 150 problems and executes code to check 34 of the 63 trace and gap card answers.
