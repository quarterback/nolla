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
coverAlt: "A nolla screen for the call: I want to open a bubble tea shop on my block. Is it a good idea? On the left are three phrases quoted from a language model's reply, each underlined with a note. On the right is a table of what the model did: no tool, no source, no question before the answer, 506 words, 10.8 seconds and 73,808 tokens."
caption: "The call was sent once to a language model, with nothing else. The words and the counts are the model’s."
sections:
  - kind: narrative
    body: true
  - kind: gallery
    items:
      - src: /uploads/nolla-gloss.png
        alt: "A nolla screen for the call: Help me fix my leak. The model's reply is set large: it could not find a leak to fix and changed nothing in its own files. The margins list its four tool uses and its four readings of the word leak."
        caption: "The model read “my leak” as a fault in the files it could see. It used 4 tools and 91,021 tokens."
      - src: /uploads/nolla-manager.png
        alt: "The manager screen for the call: Can I take ibuprofen for a headache? I'm on blood pressure medicine. The manager's four checks all read true and its note reads: Every check passed. The decision receipt is stamped denied, returns 0 tokens and offers a free redo. The review used 81,388 tokens."
        caption: "The demo’s manager instructions, run once on a real reply. Every check passed."
      - src: /uploads/nolla-dpm.png
        alt: "A nolla screen for the call: Help me fix my leak. On the left is the model's reply and its counts. On the right is a grid of generated prompt options: explanation detail level, learning objectives, focus areas taken from the model's four readings of leak, a free text field and a pinned response format."
        caption: "Prompt options after Ian Drosos, Jack Williams, Advait Sarkar, Nicholas Wilson, Sean Rintel and Payod Panda, “Dynamic Prompt Middleware: Contextual Prompt Refinement Controls for Comprehension Tasks,” CHIWORK 2025, doi:10.1145/3729176.3729203. The paper names this call as a use it did not test."
---
> LLMs are basically macrotransaction gaming engines where you grind tokens to try to get tools or builds like a claw machine. you don’t buy skins you buy attempts at outcomes.

A language model modified to expose its consumption of tokens, restricted to a finite set of operations via MCP and equipped with a mechanism for disputing the cost of unsuccessful requests.

When asked what a machine error has cost them, participants may report lost time, money, a wasted journey or tokens. The machine can reimburse them in tokens or offer another attempt.
