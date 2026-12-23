# Design

Manga artists sketch in blue pencil, then ink over it. The site works the same way, starting from the ink portrait that is Neeraj's avatar.

## Colour

Neutral paper and ink, in light and dark. Blue (`--pencil`) is the only hue, and it always means "not settled yet":

- an open pull request, against solid ink for a merged one
- "Open to work"
- a FIX message that fails validation
- portrait dots that are out of place
- a link or control under the pointer

Do not use blue as decoration. `--pencil` is for shapes. Text uses `--pencil-text`, which passes AA.

## Type

- Dela Gothic One: name, headings, project and post titles.
- Hanken Grotesk: everything else.
- Commit Mono: code, FIX values and diff counts only.

## Layout

- Work is a manga page. Panels have square 2px ink borders, narrow gutters side by side and wide gutters between rows.
- The dock floats at the bottom of every page: social links, copy email, and AI agents. It is square and inked like a panel.
- Every other list uses `.row`: title and text on the left, date on the right.
- Dots carry data: portrait darkness, one encrypted byte, one pull request state.

## Motion

- One authored moment: the portrait is pencilled, then inked, and the pointer blows it around.
- Section rules are pencilled, then inked, as they scroll in.
- View transitions cover the rest: filtered rows slide, a post title travels from the list to its page, and a theme change spreads from its button.
- With reduced motion the portrait is already inked and nothing travels.
