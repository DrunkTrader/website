# Design

One quiet column on near-black, built to be scanned in a minute. References chosen by Neeraj: xevrion.dev and arneshbanerjee.dev. Their structure is welcome here. Their signature toys are not.

## Colour

Neutral greys, dark by default, with a light theme on the toggle. Colour only carries meaning, and follows GitHub where GitHub has a convention:

- green: open pull requests, added lines, a valid FIX message, busier days in the activity graph, "Open to work", and portrait dots that are out of place
- violet: merged pull requests
- red: removed lines and a rejected FIX message
- small icon tiles, in the facts and in chips, may use any of the tints to tell one project from another

## Type

Geist for everything. Geist Mono only for small facts: section labels, dates, stacks, repository names, diffs and code.

## Layout

- The column is 42.5rem. Section labels are small mono text with a count.
- Cards have 1.125rem corners and hold an inset frame with a caption below. A `wide` card holds something the visitor can use.
- A project named in the summary is a `.chip`: its own logo or a drawn icon, then the name. Other links in running text are underlined.
- Lists use `.row`. They bleed 0.75rem past the column so their text lines up with it.
- The dock holds social links and copy email.

## Motion

- The portrait's dots fly in and settle, and the pointer blows them around.
- `.glide` is one highlight that slides to the child being pointed at or checked. Lists, filters and the dock share it.
- View transitions slide filtered rows, carry a post title to its page, and open a new theme from its button.
- With reduced motion the portrait is already settled and nothing travels.
