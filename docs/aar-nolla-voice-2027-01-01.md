# Agent Action Record: Nolla project voice

**Review date:** 2027-01-01
**Reviewed by:** Agent self-review
**Agent / system:** Claude Code
**Task or period under review:** The /nolla/ entry in the Works index
**Accountable human (name or role):** Site owner

## 1. Intent
**Instruction given (actual wording):** “But the /nolla/ agent project is still written int ehw wrong voice”
**Success defined in advance as:** The entry reads like the other works in the archive.
**Authority granted to the agent:** Revise the entry on the existing branch.
**Out of scope:** Merge, deployment and changes to the running demo.

## 2. Action
**What the agent did (step by step):** Read the other nine entries and the editorial policy. Rewrote the entry in the third person. The owner then supplied the subhead, both paragraphs and a quotation, and the agent entered them word for word.
**What it produced or changed:** `content/site/nolla.md`.
**Where actual behavior differed from the instruction:** None.
**Stayed within granted authority?** Yes.

## 3. Judgment
**Decisions the agent made on its own:** Kept “Software fiction” as the medium. Put the captions in plain third person. Used the owner's first paragraph as the page description. Placed the quotation first and added a style for it.
**Of those, which should a human have made or seen:** The owner should confirm the medium, the captions and where the quotation sits.
**Where a human actually intervened:** The owner said the voice was wrong, then wrote the description and asked for the quotation as written. The owner's text restores the restriction by MCP, which the agent's first rewrite had removed.
**Points where it should have escalated and didn't:** None identified.
**Accountable for these actions:** Claude Code for the edit. The owner controls publication.

## 4. Deviation
**Gaps between intent and action, and why (root cause):** The earlier entry spoke as the artist and addressed the reader as a tenant. The other works describe the piece in the third person.
**Good deviations (correct departures from a flawed instruction):** None.
**Confidently wrong:** The agent inferred the intended voice from the other entries. The owner did not name it.

## 5. Consequence
**Actual outcome (did the work hold up):** The site builds, and the document and copy checks pass.
**Harm / cost / risk:** The entry says MCP restricts the model. The code in this repository has no MCP connection yet.
**Downstream affected parties:** Readers and editors.
**Expected failure if this run happened 100 times:** An agent could match the archive when the owner wanted this work to differ.

## 6. Change
**Specific changes before next run:** Ask which existing entry sets the voice when the instruction names none.
**Keep doing:** Check every figure against the price schedule.
**Should not be delegated to an agent at all:** Final approval of artistic intent.
**Signal that the change worked:** The owner accepts the entry without asking for another rewrite.
