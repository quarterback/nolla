---
title: /nolla/
slug: nolla
format: project
medium: Software fiction
worksCredit: Software fiction
when: "2026"
subhead: A language model with four permitted actions and a weekly ration of 5,000 tokens
description: In /nolla/, the token becomes a currency. A tenant has to decide how much of the week’s allowance to spend on evidence.
cover: /uploads/nolla-choices.png
coverAlt: A question about a rental deposit breaks into 19 pieces. Four choices range from 100 tokens for a referral to 840 for a closer look.
caption: Thirteen words, 19 tokens. The machine splits “landlord” into “land” and “lord.”
sections:
  - kind: narrative
    body: true
  - kind: gallery
    items:
      - src: /uploads/nolla-chat.png
        alt: A chat about a rental deposit with a meter below the reply showing the time to the first token, the output count and the generation speed.
        caption: The second reply. 118 tokens in 2.1 seconds.
      - src: /uploads/nolla-start.png
        alt: The opening screen shows a balance of 5,000 tokens and offers a choice between starting a call and taking a tour.
        caption: Monday, before the first question.
---
Your landlord has kept your entire deposit for wear on the carpet. You have 4,480 tokens left until Monday.

I took the unit a language model uses to count text and made it a currency. I put the meter where the person asking the question could watch it run.

You can ask /nolla/ anything. I used the Model Context Protocol (MCP) to limit what it can do to four actions. It can refer you elsewhere, give you a quick answer, answer with sources or investigate.

A quick answer costs 200 tokens. An answer with sources costs 520. I set the price of doubt at 320 tokens.

If the machine gets it wrong, you can ask for your tokens back. You can also ask to speak to the manager.

The manager is the same language model with different instructions.
