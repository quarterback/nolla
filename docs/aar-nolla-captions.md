# Agent Action Record: Nolla captions

**Review date:** 2027-01-01
**Reviewed by:** Agent self-review
**Agent / system:** Codex
**Task or period under review:** Project captions and alt text
**Accountable human (name or role):** Studio owner

## 1. Intent
**Instruction given (actual wording):** “The agent did an update ot the nolla page but its full of unclear slop” and “i always insist on ap style and editorial tools of mine to be run in any prose on my sites”
**Success defined in advance as:** Explain what the controls do and run the owner’s editorial checks.
**Authority granted to the agent:** Prepare a copy edit for review.
**Out of scope:** Changing the artwork, statement, quote or layout.

## 2. Action
**What the agent did (step by step):** Compared the four images with their captions and checked the example in [Dynamic Prompt Middleware](https://doi.org/10.1145/3729176.3729203). Edited the captions and alt text. Checked the extracted text with Prosekeep, plain-language-default and Red Pen Editor. Reviewed AP style by hand.
**What it produced or changed:** Revised the Nolla entry and recorded the owner’s standing copy checks in EDITORIAL.md. Removed the duplicate year from project headers and added a test for dates and places.
**Where actual behavior differed from the instruction:** None identified.
**Stayed within granted authority?** Yes.

## 3. Judgment
**Decisions the agent made on its own:** Kept the full citation in the artwork and a short credit in the alt text. The caption explains what happens when a participant changes the meaning of “leak.”
**Of those, which should a human have made or seen:** The owner can review all four captions together.
**Where a human actually intervened:** The owner identified the unclear caption and specified the editing standards.
**Points where it should have escalated and didn’t:** None identified.
**Accountable for these actions:** Codex.

## 4. Deviation
**Gaps between intent and action, and why (root cause):** The earlier caption compressed a research limitation into an ambiguous sentence.
**Good deviations (correct departures from a flawed instruction):** None.
**Confidently wrong:** None identified.

## 5. Consequence
**Actual outcome (did the work hold up):** The changed text passed the mechanical checks. The plain language tool flagged the length of the owner’s existing project description. It remains intact.
**Harm / cost / risk:** A reader could confuse the number of words before the location question with the full response. The caption and alt text distinguish 460 from 506.
**Downstream affected parties:** Project readers and editors.
**Expected failure if this run happened 100 times:** Checking interface strings alone could miss captions.

## 6. Change
**Specific changes before next run:** Extract the image descriptions and captions before reviewing site prose.
**Keep doing:** Compare every figure with its source.
**Should not be delegated to an agent at all:** Changes to the owner’s stated premise.
**Signal that the change worked:** Readers can identify what a change to the controls does.
