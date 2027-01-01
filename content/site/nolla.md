---
title: /nolla/
slug: nolla
format: project
medium: Interaction prototype
worksCredit: Interaction prototype
when: "2026"
subhead: A language model with a visible token budget and a fixed set of actions
description: What changes when you can see how a language model uses tokens and choose how much work to give it? Nolla explores that question through two interfaces.
cover: /uploads/nolla-choices.png
coverAlt: A question about a rental deposit breaks into 19 pieces. Four choices range from 100 tokens for a referral to 840 for a closer look.
caption: An early version of the demo shows how a question breaks into tokens.
sections:
  - kind: narrative
    body: true
  - kind: gallery
    items:
      - src: /uploads/nolla-chat.png
        alt: A chat about a rental deposit with a meter below the reply showing the time to the first token, the output count and the generation speed.
        caption: The meter under the second reply shows 118 tokens and 385 milliseconds to the first token.
      - src: /uploads/nolla-start.png
        alt: The opening screen shows a balance of 5,000 tokens and offers a choice between starting a call and taking a tour.
        caption: The weekly allowance before the first request.
---
What would you ask a language model to do if you could see how much of your weekly allowance each request would use?

A tenant types 13 words about a rental deposit. Beneath the question, /nolla/ shows 19 pieces of text, or tokens. Even “landlord” splits in two.

The demo gives you 5,000 tokens a week. You can ask where to take the question, get a quick answer, request sources or ask for a closer look. A quick answer costs 200 tokens from your allowance. An answer with sources costs 520. You make that choice before the model starts writing.

The allowance uses a simulated price schedule. A separate chat view shows the model’s own output token count, how long the first token took to arrive and how many tokens it generated per second.

How much authority goes with a request? The demo specification calls for a fixed set of tools connected through the Model Context Protocol (MCP). You can ask in your own words. The agent can act only through the tools the designer has made available.
