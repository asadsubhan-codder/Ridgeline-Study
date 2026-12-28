# Ridgeline Study

Ridgeline is a browser-based study app for high school math and computer engineering. A learner predicts an outcome, experiments with a model, solves a problem, and explains the result in their own words.

In the [first electronics lesson](src/path/steps/e1.ts), the learner predicts what happens to the voltage when a hand covers a light sensor. A slider lets them test the prediction. In [the first math lesson](src/path/steps/m1.ts), moving two strips around a square shows why completing the square works.

## Try it locally

Use Node.js 24 and npm. Run these commands from a terminal with Git installed.

```sh
git clone https://github.com/asadsubhan-codder/Ridgeline-Study.git
cd Ridgeline-Study
npm ci
npm run dev
```

Open [localhost:5197](http://localhost:5197) and select **Start** on **Today**. No account or API key is required.

## How to study

- **Today** offers a starting point and practice with feedback.
- **Plan** shows a 33-day schedule starting on the first visit. It draws on [20 math steps and 14 engineering steps](src/path/steps/index.ts) and includes [four practice papers](src/path/papers.ts). Some steps are optional.
- **Library** lets learners revisit individual topics. Some optional exercises refer to a textbook. Learners need their own copy for those questions.
- **More** includes a focus timer and backup settings.

## Saving work

Progress stays in the current browser profile. Before clearing site data or changing devices, use **More → Settings → Export backup**. Importing a backup replaces the progress in that browser. The plan start date is stored separately. Keep backups private because they can contain personal study, habit, and workout records.

## Development

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run the Vitest suite |
| `npm run build` | Build the static site in `dist/` |
| `npm run preview` | Preview the build on port 5198 |
| `npm run test:e2e` | Run Playwright tests with Google Chrome installed |

See [Contributing](CONTRIBUTING.md) for the code layout, ways to check a lesson, and what to include in a bug report.

## License

[MIT](LICENSE) © 2026 Afzal Subhan. Third-party packages, linked videos, and referenced textbooks retain their own licenses.
