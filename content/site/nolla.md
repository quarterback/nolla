---
title: /nolla/
slug: nolla
format: project
medium: Software fiction
worksCredit: Software fiction
when: "2026"
subhead: An experimental interface for the operation of large language models
description: A language model modified to expose its consumption of tokens, restricted to a finite set of operations via MCP and equipped with a mechanism for disputing the cost of unsuccessful requests.
cover: /uploads/nolla-record.png
coverAlt: "A nolla screen for one call about a rental deposit. On the left is the agent's reply with three phrases underlined and a note on each. On the right is a table of the agent's operations with a result, a kind of evidence and a charge in tokens for each. One operation, reading a file, is stopped. Below are a button to speak to a manager and the manager's decision."
caption: One call, shown as what the agent said, what the agent did and what each step was charged.
sections:
  - kind: narrative
    body: true
  - kind: gallery
    items:
      - src: /uploads/nolla-gloss.png
        alt: "The same call set as a large text. Three phrases in the agent's reply are struck through and carry a charge in tokens. The agent's operations run down the left margin and the desk's notes down the right. The manager's decision overlaps the bottom of the text."
        caption: The same call as a text with its margins.
      - src: /uploads/nolla-manager.png
        alt: "The manager screen for the same call. Three questions are set large with their choices: what went wrong, what did it cost you and what would make it right. The manager's checks of each claim run down the left margin. A decision receipt stamped partly approved returns 14 of 183 tokens and gives 0 tokens for a filing fee and a day off work."
        caption: The manager asks three questions and returns 14 of 183 tokens.
      - src: /uploads/nolla-dpm.png
        alt: "A nolla screen for the call: Help me fix my leak. On the left is the agent's reply about a faucet, with a note that the call does not say what is leaking, and a list of charges for the first response and three changes. On the right is a grid of generated prompt options: explanation detail level, learning objectives, focus areas, a free text field and a pinned response format."
        caption: "Prompt options after Ian Drosos, Jack Williams, Advait Sarkar, Nicholas Wilson, Sean Rintel and Payod Panda, “Dynamic Prompt Middleware: Contextual Prompt Refinement Controls for Comprehension Tasks,” CHIWORK 2025, doi:10.1145/3729176.3729203. The paper names this call as a use it did not test."
---
> LLMs are basically macrotransaction gaming engines where you grind tokens to try to get tools or builds like a claw machine. you don’t buy skins you buy attempts at outcomes.

A language model modified to expose its consumption of tokens, restricted to a finite set of operations via MCP and equipped with a mechanism for disputing the cost of unsuccessful requests.

When asked what a machine error has cost them, participants may report lost time, money, a wasted journey or tokens. The machine can reimburse them in tokens or offer another attempt.
