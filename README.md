# Smart Campus Room Availability Checker

Software Engineering Practice Work #11 extends the final Practice #10 project with an optional explanation for the classroom demo. Room A has a fictional booking from 10:00 to 11:00. The fixed demo clock is 09:00.

## Run locally

Use Node.js 20 or newer and npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Try 660–720 to see an available slot and 630–690 to see a conflict. Choose **Explain availability** to request a clearly labeled mock explanation.

The server-side route works in both Vite dev and preview. To run the built prototype locally, run `npm run build` followed by `npm run preview`. The API needs the running Vite server.

## Verification

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

Set `EXPLANATION_MODE=timeout`, `EXPLANATION_MODE=error` or `EXPLANATION_MODE=missing_key` before starting Vite to demonstrate fallback. The default mode uses a local mock and requires no account or credentials.

See [Feature contract](docs/FEATURE.md) and [Prompt comparison](docs/PROMPTS.md), and [Code review](docs/REVIEW.md).

## Practice 13: pair workflow

This repository imports the saved Bolt Smart Campus export used as the source for the previous practice. Historical evidence is retained under its original practice folders; new Practice 13 runs are recorded separately in `evidence/practice13/`.

- Author of the feedback improvement: **BaonixD**; reviewer: **adjansxzd**.
- Author of the regression test: **adjansxzd**; reviewer: **BaonixD**.
- Feedback branch: `fix/duration-feedback`.
- Test branch: `test/duration-121-feedback`, created from `main` after the feedback PR is reviewed and merged.
- Preserve booking decisions, fictional fixtures and all historical tests.
- Existing test T07 already rejects 121 minutes. The new test must also check actionable feedback and unchanged booking data.

The demo uses a fixed current time of **540 minutes (09:00)**. Enter start **720**, end **841** for the 121-minute rejection. Enter end **840** to check the accepted 120-minute boundary. These cases avoid the fictional 10:00–11:00 booking.

Run all four verification commands above before a review or merge. Human reviews and screenshots must record actual observations. AI findings require independent verification. No Practice 13 change should be merged without the other participant's approval.
