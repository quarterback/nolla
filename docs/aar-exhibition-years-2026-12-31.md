# Agent Action Record: years on project titles

**Review date:** 2026-12-31
**Reviewed by:** agent self review
**Agent / system:** Claude (cloud session), branch `claude/exhibition-years-2026-12-31`
**Task or period under review:** Caption projects with their year
**Accountable human (name or role):** Ron Bronson, repository owner

## 1. Intent: what was supposed to happen
**Instruction given (actual wording):** Exhibitions need years, set the way artists caption work, on the front page and on each project page.
**Scope:** `editor/render.js`, `editor/site.css` and project text.
**Success defined in advance as:** every project title carries its year.

## 2. Action: what actually happened
- Titles read "Title (year)" on the front page, project pages and the Projects list. The year comes from each project's date field.
- On project pages the venue and date line sits directly under the title, above the description.
- Fixed one typing error and replaced two double hyphens with commas in the Death to UX text.
- Linked the founder's name on About to ronbronson.design.
- Moved the studio photo from About to the front page, took the projects off the front page, and set the Projects page in date order, newest first.
- Renamed Projects to Activities and set it as rows of four pictures, each captioned with title and year. Added the reference desk and a picture for the 2021 zine. Moved the section to /activities with redirects from /projects.

**Evidence:** `npm run build` and pictures of the built pages at 1440 and 390 pixels.

## 3. Judgment: human in the loop
- **Owner decisions:** the year in brackets after the title.
- **Agent decisions made alone:** regular gray weight for the year, the venue line's position, and the two text fixes.

## 4. Deviation: the gaps
- Most of the earlier reference sites could not be opened from this session, so the format follows the standard caption convention of title and year.

## 5. Consequence: what it cost or risked
- A date field with no four digit year shows no year.

## 6. Change: what to do differently
- Caption projects with their year from the first build.
