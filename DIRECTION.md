# Sahi Recharge (सही रिचार्ज)

Named Kitne Din until 30 December 2026.

## Brief (self-authored; the owner said "make a new site for public help", then "Hindi type, so it goes viral", then "competition focused")
Public site for people in India choosing a Jio or Airtel prepaid recharge. In ten seconds: pick how long and how much internet, see both companies' plan and who is cheaper. Second job: check your own recharge and get a verdict. Both end in a card you can share.
Feel: a match, blunt, quick. References: a cricket scoreboard, a boxing poster, a shopkeeper's straight answer.
Hindi in Devanagari is the default (`/`), English is at `/en`.

## Category default refused
Grids of plan cards with a "Recharge" button each, app icons in a row, "best value" ribbons on everything. Here two plans face each other and one of them loses.

## Explorations
Round one (`explore/a`, `b`, `c`): a marigold curtain, a wall calendar, a scratch card. The curtain was built and the owner rejected the theme.
Round two (`explore/v2`, `explore/v3`): "The site is a match between two companies." The owner approved v3.

## Tokens (`app/globals.css`, first line)
White page, ink `#14151A`, Jio half `#1238C9`, Airtel half `#D6002A`, yellow `#FFD91A` only on the cheaper one. Radius 4 to 6px. No shadow except the open list. No company logos.
Type: Khand 700 for headings and prices (narrow, so a four-digit price fills half a phone; draws Hindi and Latin together), Mukta 500 and 700 for the rest.

## Richness source
The two colour halves and the prices. Nothing decorative.

## Grammar: tool-first
1. Who is cheaper for what I need? (picker) 2. Who wins overall? (scoreboard) 3. Am I being overcharged? (checker) 4. Show me all of them (lists) 5. My other questions (FAQ) 6. Can I trust this? (date, open data)

## Signature
A scoreboard. On opening, the blue and red halves run into each other and recoil (560ms). Every price sits on split-flap cards: three old digits fall away before the real one (160ms each, digits 90ms apart), then the yellow tag stamps down on the cheaper side. Changing a choice slides the black marker to it, flips the prices again and slides in only the facts that changed. The scores further down flip when they come into view. A strip of the cheapest plans runs under the match; it stops on hover, focus, its own button and off screen. Reduced motion, High Contrast and no JavaScript: the same result, still.

## Who wins
Same number of days: the lower price. Different days: the lower cost of 28 days, and the tag says so.

## Plan finder (`/find-my-plan`)
One question at a time, big equal choices, and a counter of plans still left that flips down with every answer. The result is one block in the operator's colour, then what was asked against what the plan gives (tap an answer to change it), then the other plans, each with a short reason. Yellow only when the plan gives everything asked; otherwise the page says it is only the closest. The SIM somebody asked for is never swapped. Answers live in the address, so the back button works and a result can be sent.

## Voice
The first line says plainly what the site is for: "अपनी ज़रूरत का सही प्लान चुनो", then "Jio और Airtel का प्रचार हटाकर, सिर्फ़ दाम, दिन और डेटा।" The question "Jio या Airtel, सस्ता कौन?" stays on the share card.
A friend in casual spoken Hindi ("लुट रहे हो?"), numbers exact, jokes only in verdicts, never in facts.

## Content
All copy, both languages: `lib/words.ts`, `lib/pages.ts`, `lib/faq.ts`. Every number in it is computed from the live data.
