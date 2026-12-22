# Agent Action Record: Public 0000 page at the front of 0000th.ai

**Review date:** 2026-12-22
**Reviewed by:** agent self review
**Agent / system:** Claude (cloud session), branch `claude/placeholder-2026-12-22`
**Task or period under review:** Put a public placeholder at the front of 0000th.ai while the studio site is designed
**Accountable human (name or role):** Ron Bronson, repository owner

## 1. Intent: what was supposed to happen
**Instruction given (actual wording):** Put a placeholder up on 0000th.ai, which still serves the desk.
**Scope:** the page at `/`, the Worker route that returns it, one test, the README. The desk, the chat and the API stay as they are.
**Success defined in advance as:** `/` returns the 0000 page with no login, the desk still loads at `/desk`, and the checks pass.

## 2. Action: what actually happened
1. Added `src/worker/placeholder.ts`, one HTML page held as a string. It shows the tic tac toe device, an email link, the wordmark 0000 and a cursor block that blinks four times and then holds. Reduced motion turns the blink off.
2. Added `public/0000.svg` as the page icon and `public/fonts/bricolage-grotesque-latin-700-normal.woff2`, served from the site.
3. Added a `GET /` route in `src/worker/index.ts` that returns the page. Every other path behaves as before, so the desk loads at `/desk` and the chat at `/chat`.
4. Changed the page test to ask for `/desk` and added a test that `/` returns the 0000 page with `DEV_MODE` off.
5. Added a Front page section to the README, including the Cloudflare Access change the page needs.
6. Rendered the page at 1440px and 390px and looked at both. Ran `npm run check` (54 tests) and `npm run check:docs`.

## 3. Judgment: human in the loop
**Decisions made without the owner:**
- The desk moved from `/` to `/desk` so the invited people can still reach it.
- The look follows the white studio pages on the design canvas: Bricolage Grotesque, near black text, cobalt `#1a2fb0` for the cursor and the zeros in the device.
- The email link first opened a message to ron@ronbronson.com.
- The page has no sentence of copy. The owner writes site copy.
- The device is the agent's drawing of the four zero tic tac toe mark and stands in for the owner's own.

## 4. Deviation: the gaps
The page is open to the public only after the Access application in Cloudflare Zero Trust stops covering `/`. That setting lives outside the repository and the agent has no access to it. The live site was never loaded from this session.

## 5. Consequence: what it cost or risked
If the Access application still covers the whole domain after the deploy, visitors keep getting the login page and the placeholder stays hidden. If Access is removed from the whole domain instead of narrowed, `/api` rejects every request, since the Worker requires the Access token there.

## 6. Change: what to do differently
Record the Access paths in `wrangler.toml` comments once the owner confirms the setting, so the next run does not have to infer them.

## Second pass: email address and Access
**What changed:**
- The email link now opens a message to bronsonr@umich.edu, the address the owner chose.
- The Access application for 0000th.ai now covers `0000th.ai/desk`, `0000th.ai/chat` and `0000th.ai/api`. The change was made through the Cloudflare API on 2026-12-22. The front page is public and the owner confirmed it loads.
- The `nolla` Worker was deleted and recreated in the dashboard the same day. The repository code was deployed to the new Worker with the same custom domains.
