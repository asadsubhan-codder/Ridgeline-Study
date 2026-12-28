# Contributing to Ridgeline

You can help by checking an answer, testing a lesson with a keyboard or phone, or fixing a bug. Start with [open issues](https://github.com/asadsubhan-codder/Ridgeline-Study/issues) to avoid duplicating work.

## Report a problem

Include the lesson title, steps to reproduce, expected result, and actual result. For a math or electronics correction, include your calculation and units. For layout problems, include the browser and screen size. Remove student names, grades, and other personal information from screenshots. Never attach a progress backup.

## Find the relevant code

| Change | Start here |
| --- | --- |
| Lesson prompts and answers | [Steps](src/path/steps) |
| Interactive diagrams | [Scenes](src/path/scenes) |
| Scheduling and reviews | [Calendar](src/path/calendar.ts) and [engine](src/path/engine.ts) |
| Practice papers | [Papers](src/path/papers.ts) |
| Progress and imports | [Database](src/data/db.ts) and [schema](src/data/schema.ts) |
| Browser checks | [End-to-end tests](e2e) |

## Check a change

1. Fork the repository, clone your fork, and create a branch for one change.
2. Follow the [local setup](README.md#try-it-locally) from the dependency installation step. Use a fresh browser profile for first-visit tests.
3. For a new question, solve it independently and test a correct answer, a common mistake, and the feedback for each. Include only original material or content you have permission to distribute.
4. Add a regression test for a bug fix. Run `npm test` and `npm run build`. For a change to navigation or storage, install Google Chrome and run `npx playwright test e2e/days.spec.ts`.
5. Open a pull request explaining the learner-facing change, how you tested it, and any checks you could not run. Leave out build outputs, backups, private documents, and dependencies.
