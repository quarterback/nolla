# Agent Action Record: Public site and its editor on 0000th.ai

**Review date:** 2026-12-31
**Reviewed by:** agent self review
**Agent / system:** Claude (cloud session), branch `claude/site-and-editor-2026-12-31`
**Task or period under review:** Replace the 0000 placeholder with the designed site, built from content files, and add an editor for those files
**Accountable human (name or role):** Ron Bronson, repository owner

## 1. Intent: what was supposed to happen
**Instruction given (actual wording):** Build the approved design into the repository, with the same editing system as ronbronson.design, and merge it.
**Scope:** the public pages at `/`, `/projects`, `/projects/<address>` and `/about`, the content files behind them, the editor at `/editor/`, the Worker routes, tests and the README. The desk, the chat and the API stay as they are.
**Success defined in advance as:** the public pages render from Markdown files in the approved design, the editor opens and can start a project, the desk still loads at `/desk`, and the checks pass.

## 2. Action: what actually happened
- Added `content/site/` with `home.md`, `about.md`, `a-parliament-of-neighbors.md` and `design-for-the-public.md`.
- Added `editor/`, ported from the editor in the `2026-site` repository. It uses Decibel CMS for storage, drafts and front matter. `site.config.js` defines three page types (project, About, front page) and six sections (text, film, row of pictures, dated list, credits, front page projects).
- Added `editor/render.js` and `editor/site.css`. They carry the approved design: a type system with named roles, color roles, a 4, 8 and 12 column grid, Raizent for headings and PP Neue Montreal for text, and the traced 0000 mark.
- Added `editor/build.mjs`. `npm run build` now builds the desk, then the public pages into `dist/_site/`, then the editor into `dist/editor/`.
- Changed the Worker. It serves the built pages at their public addresses, answers 404 with the site's own page, hides `/_site/`, and serves the editor at `/editor/`.
- Removed `src/worker/placeholder.ts` and its font. Replaced `public/0000.svg` with the new mark.
- Added `0000th.ai/editor` to the Cloudflare Access application, so the editor needs a sign in.
- Updated the tests and the README.

**Evidence:** `npm run check` passed with 56 tests. `npm run check:docs` passed. A local Worker answered 200 for `/`, `/projects`, `/projects/a-parliament-of-neighbors`, `/editor/` and `/desk`, and 404 for `/about`, `/projects/nope` and `/_site/home`. The Scrumptious UI layout checker found nothing on the three public pages at 19 widths from 320 to 1600 pixels. The editor opened, started a project and showed its preview with no script errors.

## 3. Judgment: human in the loop
- **Owner decisions:** the page structure, the mark, the two typefaces, white with one blue, the Contact link in words, the two projects on the front page and their order, the film for A Parliament of Neighbors, the editor address and the merge.
- **Agent decisions made alone:**
  - Empty fields show nothing. The front page has no opening sentence until one is written, and About stays out of the menu until it has content.
  - A project with only a title, place and date is listed without a link, so nobody lands on an empty page.
  - Each project shows its place and date under the title until it has a short phrase.
  - `/projects` is a plain list of project titles.
  - The film loads from YouTube only after the visitor chooses to play it.

## 4. Deviation: the gaps
- The owner asked for the same editor as ronbronson.design. That editor's page types and sections are specific to that site, so this one has its own set. The storage, drafts, publishing and screens are the same.
- The film poster comes from YouTube and was not visible in the test environment, which blocks that address. The poster was not seen before the merge.
- Saving and publishing from the editor were not tested, because they need the owner's GitHub token.

## 5. Consequence: what it cost or risked
- Publish in the editor merges to `main`, and every merge deploys. A wrong content file stops the build, so the live site keeps its last good version.
- Draft branches trigger the Cloudflare build connection as well as GitHub Actions. Builds of draft branches can fail without affecting the live site.
- The font files are in a public repository. The Raizent license notice stays in `editor/site.css`.

## 6. Change: what to do differently
- Open the live pages after the deploy and confirm the film poster, since the test environment could not load it.
- Run one save and one publish from the editor with the owner present before relying on it.
- Add new sections in `editor/site.config.js` and `editor/render.js` together, then add a test page.
