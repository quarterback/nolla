# Agent Action Record: Projects page and front page

**Review date:** 2027-01-02
**Reviewed by:** Agent self-review
**Agent / system:** Claude Code
**Task or period under review:** Projects page, front page and site type
**Accountable human (name or role):** Site owner

## 1. Intent
**Instruction given (actual wording):** “it would just have the projects in a 4 by row grid four to a row with their name the year”
**Success defined in advance as:** A page named Projects with four projects to a row, each with its name, year and one phrase. A front page with the studio statement and a picture. The site’s own type on every page.
**Authority granted to the agent:** Change the templates, styles and content on a branch.
**Out of scope:** Merge and deployment.

## 2. Action
**What the agent did (step by step):** Replaced the year index with a grid inside the standard page layout. Removed the index script and stylesheet. Took the projects off the front page and added a picture. Renamed Works to Projects in the menu and links. Updated the editor fields, tests and README.
**What it produced or changed:** `editor/render.js`, `editor/generate.js`, `editor/site.css`, `editor/app.js`, `editor/site.config.js`, `content/site/home.md`, two project phrases, tests and README.
**Where actual behavior differed from the instruction:** None.
**Stayed within granted authority?** Yes.

## 3. Judgment
**Decisions the agent made on its own:** Used the studio storefront picture on the front page, which About also shows. Kept newest first as the order. Shortened two phrases so that each reads as a phrase.
**Of those, which should a human have made or seen:** The owner should choose the front page picture and review the ten phrases.
**Where a human actually intervened:** The owner named the page, the grid and the register of the phrases.
**Points where it should have escalated and didn’t:** None identified.
**Accountable for these actions:** Claude Code for the changes. The owner controls publication.

## 4. Deviation
**Gaps between intent and action, and why (root cause):** The earlier index used a monospace face and its own layout, apart from the rest of the site.
**Good deviations (correct departures from a flawed instruction):** None.
**Confidently wrong:** None identified.

## 5. Consequence
**Actual outcome (did the work hold up):** Browser checks at 1,363 and 390 pixels wide found four columns on desktop, one on phones, the site’s two typefaces and every picture loading. All tests pass.
**Harm / cost / risk:** The front page and About show the same picture until the owner chooses another.
**Downstream affected parties:** Site visitors and the editor.
**Expected failure if this run happened 100 times:** A project with no picture would show an empty frame.

## 6. Change
**Specific changes before next run:** Ask for the front page picture before building.
**Keep doing:** Check the fonts in the browser after a layout change.
**Should not be delegated to an agent at all:** Approval to publish.
**Signal that the change worked:** The owner accepts the Projects page and the front page without another layout change.
