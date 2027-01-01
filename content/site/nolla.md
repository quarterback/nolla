---
title: /nolla/
slug: nolla
format: project
medium: Software fiction
worksCredit: Software fiction
when: "2026"
subhead: A language model fitted with a price list and a weekly allowance of 5,000 tokens
description: /nolla/ makes the token, the unit a language model uses to count text, into a currency. Each request shows its price before the model starts writing.
cover: /uploads/nolla-choices.png
coverAlt: A question about a rental deposit breaks into 19 pieces. Four choices range from 100 tokens for a referral to 840 for a closer look.
caption: A question of 13 words shown as 19 tokens. “Landlord” splits into “land” and “lord.”
sections:
  - kind: narrative
    body: true
  - kind: gallery
    items:
      - src: /uploads/nolla-chat.png
        alt: A chat about a rental deposit with a meter below the reply showing the time to the first token, the output count and the generation speed.
        caption: The meter under the second reply shows 118 tokens in 2.1 seconds.
      - src: /uploads/nolla-start.png
        alt: The opening screen shows a balance of 5,000 tokens and offers a choice between starting a call and taking a tour.
        caption: The weekly allowance before the first request.
---
/nolla/ takes the token, the unit a language model uses to count text, and makes it a currency. Each person gets 5,000 tokens a week. The balance refills on Monday.

A person types a question and chooses one of four actions from a price list before the model writes anything. In the demonstration, a tenant asks about a landlord who kept a rental deposit. A referral costs 100 tokens, a quick answer 200, an answer with sources 520 and a closer look 840.

A meter runs while the answer arrives. A receipt then lists each charge and the balance drops.

A person who thinks the answer is wrong can ask for tokens back at a counter, up to 300 at a time. Larger claims go to a manager. The manager is the same language model with different instructions.

Ron Bronson built /nolla/ as software fiction and as a place to test prices and refunds for a language model.
