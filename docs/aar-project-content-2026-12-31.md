# Agent Action Record: Project and About content from existing writing

**Review date:** 2026-12-31
**Reviewed by:** agent self review
**Agent / system:** Claude (cloud session), branch `claude/project-content-2026-12-31`
**Task or period under review:** Fill the two project pages and the About page with writing that already exists in the owner's other repositories
**Accountable human (name or role):** Ron Bronson, repository owner

## 1. Intent: what was supposed to happen
**Instruction given (actual wording):** The site launched with titles, places and dates only. The other repositories and earlier sessions already hold the writing for these projects, and the pages need it.
**Scope:** `content/site/a-parliament-of-neighbors.md`, `content/site/design-for-the-public.md`, `content/site/about.md` and one picture in `public/uploads/`. The design, the editor and the Worker stay as they are.
**Success defined in advance as:** each page carries the owner's existing text, Design for the Public has its own page with a picture, About appears in the menu, and the checks pass.

## 2. Action: what actually happened
- A Parliament of Neighbors: the short phrase and the opening project notes come from the Thinking Weapons site and the earlier project page in `dev-site`. The two longer paragraphs come from the 2023 blog post in `bonus-time/posts/`.
- Design for the Public: the short phrase and the opening sentence come from the Thinking Weapons site. The account of the event comes from `2026-site/legacy/src/content/work/design-for-the-public-24.md`. Added a credits section drawn from that account.
- About: the text is the studio statement the owner supplied, under the studio's name, followed by a dated list of exhibitions and convenings from the Thinking Weapons site. The earlier third person biography came off the page.
- PDX Digital Corps: added as a third project. The short phrase and opening come from the Thinking Weapons site, and the text comes from the July 2025 blog post in `bonus-time/posts/`. Its picture is `bonus-time/assets/digital-corps.jpg`.
- Manipulation Engineering: added as a project. Its opening paragraph is a new summary of the eight scenarios and the printed book, written at the owner's request from the Notion site where the work first ran under the name Consequence Design. The paragraphs after it are the owner's text from that site. Its lead picture is a photo of the printed book at the exhibition, cropped to the book.
- Pensulo: added as a project with its one sentence description, its year and a supplied photo of the cards.
- Death to UX: added as a project. The text is the Portland Design Festival listing and the description on the Thinking Weapons site. Its pictures are supplied photos of the room and the wall charts, with the festival graphic.
- PDX Digital Corps: a supplied photo of the finale replaced the earlier presentation photo.
- Added five pictures the owner supplied: the Digital Corps badge as that project's lead picture, four scenario images for Manipulation Engineering, chosen from a larger set since the page describes the project and does not catalog every scenario, and three pictures for A Parliament of Neighbors (the title slide on the gallery screen, the wall of responses and the flyer). The tall ones are cropped square and the phone screen edges are removed.
- The Hidden Cost of Everything: added as a mention on the front page, the Projects list and the About list, with the description from the Thinking Weapons site. It has no page of its own.
- About: added a supplied portrait of the founder below the text, at half width on wide screens.
- Design for the Public: the photo of the full room leads again, with supplied photos of the program, a panel, the room and a talk below it. Each row holds at most one picture of an object and the rest show people.
- Aggregate: added as a project with five photos from the owner's album of the 2014 conference and the description from the Thinking Weapons site.
- Years Ahead: added as a project with three supplied photos. The short phrase and the paragraph are new, written from the event's schedule, since no text about it exists in the repositories.
- Every page: added a description, a canonical address, Open Graph tags and Twitter card tags in `editor/render.js` and `editor/generate.js`. A project shares its lead picture. Pages without one share `public/card.png`, the mark on white. The page for a missing address is marked as not for search.
- Front page: set the supplied tagline above the first project.
- About: set a picture of the studio as the lead picture, and opened the text with the sentence that names the studio, ahead of the biography. `editor/render.js` and `editor/site.css` gained a short phrase on the About page for this.

**Evidence:** `npm run build` built ten pages, up from four. The layout checker found nothing on the front page, About and the Design for the Public page. Pictures of the built pages at 1440 and 390 pixels looked correct. `npm run check` passed with 56 tests. `npm run check:docs` passed.

## 3. Judgment: human in the loop
- **Owner decisions:** the two projects, their order, the film, and the rule that the owner writes the site's words.
- **Agent decisions made alone:**
  - Chose which existing passages go on each page and in what order.
  - Left out the sentence in the 2023 post that points to the companion site, since that site is offline.
  - Fixed two typing errors in the source text ("tried to wrestling", "attendees o make") and wrote the co-producer's name as Technologists for the Public Good.
  - Replaced the closing line that printed a web address with nothing, since the pages never show a raw address.
  - Left PDX Futures Bureau and the zine off the About list.
  - Used the middle of the July 2025 post for PDX Digital Corps and left out its opening and closing, which describe that week.
  - Changed one phrase in the Manipulation Engineering text, from the earlier project name to "This project".
  - Replaced the long dashes in three passages of the owner's text with commas, because the repository's document check rejects them.
  - Chose which of four studio pictures leads the About page.

## 4. Deviation: the gaps
- The first build of the site shipped these pages without their text although the text existed. This run corrects that.
- Pensulo has no longer text in the sources.
- The Design for the Public lead picture is also used on other sites the owner runs.
- Tall photos are cropped to the wide lead picture shape, which loses part of each.

## 5. Consequence: what it cost or risked
- The live site showed two bare entries for a short time after launch.
- The text is a selection. The owner may want different passages, and can change them in the editor.

## 6. Change: what to do differently
- Before building a page for a project, search the owner's other repositories and earlier sessions for its existing text and pictures.
- Ask for a second picture of Design for the Public so this site has its own.
