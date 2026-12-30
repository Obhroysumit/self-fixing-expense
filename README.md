# Self-fixing expense list

## Run (Windows)
Needs Node.js, Git, a MongoDB Atlas cluster and OpenCode (`npm install -g opencode-ai`).

1. Run `npm install` inside `website`, `fixer` and `checks`.
2. Inside `checks`, run `npx playwright install chromium`.
3. Create `fixer/.env` with `MONGO_URL=<your Atlas connection string>`.
4. Terminal 1: `cd fixer`, then `node server.js`.
5. Terminal 2: `cd website`, then `npm run dev`.

## Agent
OpenCode with `opencode/mimo-v2.6-flash-free`. Cost per fix: 0 (free model).
Time per fix: about 1 to 2 minutes (57 to 119 seconds in my runs) (time limit: 5 minutes).

## Decisions
- OpenCode: I had no paid agent access.
- Mimo model: it could read the screenshot in my test; some others could not.
- The agent works in a separate git worktree and may only change `website/src`.
- "fixed" only if a check fails before the fix and passes after it.

## Known problems
- Only bugs covered by the checks can be verified (totals, row amounts, adding an item, text contrast).
- Two earlier fixes failed the checks and I did not find out why.
- Windows only (`taskkill`, folder junction).
- Free models may be withdrawn, and may keep the data sent to them.

## Not finished
- Auto reload was checked in the recorded demo. A malicious note was tried once and the agent did not follow it. Undo was tested through the API.



