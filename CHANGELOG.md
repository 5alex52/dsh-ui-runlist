# Changelog

## Unreleased

## 0.2.3 — 2026-12-31

DSH 0.4 support. `engines.dsh` is now `^0.4.0-rc.2`; the old
`^0.3.0-rc.1` range made the plugin manager skip the bundle on
0.4.0-rc.2 with `incompatible-version`.

- No source changes: the `sidebar.footer.action` seat, the
  `uiWorkspace.openSession` call, the `useSessions` / `useSessionStatus`
  standard props and the Client locale service keep their shapes in 0.4.
- Verified on 0.4.0-rc.2: the bundle loads without a skip line and the client
  module is requested by the shell.
- DSH 0.3.x is no longer admitted by the range.

### Added

- A screenshot at the top of both READMEs (`assets/running-sessions.png`),
  shipped in the tarball and declared in `screenshots.json` for the plugin
  storefront: the list open above the foot with two Sessions in flight and
  their elapsed time.

## 0.2.2 — 2026-12-14

DSH 0.3 support.

- `engines.dsh` is now `^0.3.0-rc.1`. The old `>=0.1.1-rc.2 <0.3.0-0` range
  made the plugin manager skip the bundle on 0.3.0-rc.1.
- **Compiles against React 19**, which is what the 0.3 client runtime seeds in
  the module table: `react`/`react-dom` `^19.3.1`, `@types/react` and
  `@types/react-dom` `~19.3`. No runtime change — the seats, standard props and
  hooks the footer uses (`sidebar.footer.action`, `useSessions`,
  `useSessionStatus`) are unchanged.
- Removed the unused `dsh.compatibility` manifest block; `engines.dsh` is
  authoritative and the block still carried the old range.
- `lib/` rebuilt from `src/`; `tsc --noEmit` is clean on the React 19 types.
- DSH 0.2.x is no longer admitted by the range.

## 0.2.1 — 2026-12-06

The list now actually opens, and the surface is finished.

- **Fixed: the surface opened with its list hidden.** The footer trigger still
  called the old section's fold action, so every open flipped the persisted
  `collapsed` flag and the body rendered `hidden` — the foot row worked, but
  the list behind it never appeared. The fold store, its module dependency, and
  the leftover chevron are gone; opening the trigger always shows the rows.
- The trigger is drawn only while the list has rows, matching the README and
  the old section; with nothing running the foot stays empty.
- The surface is clamped to the viewport with an 8px margin, so a narrow window
  or a moved sidebar cannot push it off-screen; it re-places on resize and on
  the wide/rail toggle, and caps at `min(60vh, 520px)`.
- Keyboard support: Arrow Down on the trigger opens the list and focuses the
  first row; Arrow Up/Down, Home, and End move between rows; Escape closes and
  returns focus to the trigger. A pointer outside still closes without
  stealing focus.
- The surface rises and fades in over 160ms, and does not animate under
  `prefers-reduced-motion`.
- The elapsed-time tick runs only while the surface is open instead of for the
  lifetime of the footer row.
- **The trigger now belongs to the foot.** It borrows the panel rows'
  geometry — 32px tall, 12px radius, the same 3px paint inset and 9px text
  padding — so its glyph lands on the sidebar's icon axis instead of 6px to
  the left, and the foot no longer holds one row 10px taller than its
  neighbours. In the rail the same box keeps the 12px corner of the collapsed
  panel rows instead of turning into a circle.
- **The list is inset once, not twice.** The header and the rows now agree on
  a 12px text inset, so the header count shares its right edge with the
  elapsed-time column; the reserved scrollbar gutter that pushed the two
  apart is gone.
- Rows ask for `font-family: inherit`; without it a `<button>` fell back to
  the browser's default face inside the host's UI font.
- **A waiting row gives its trailing slot to the label.** *Waiting for you*
  now owns that slot and the running clock is drawn only for a row that is
  still running, which also gives the truncated title more room.
- **The state ring reads at a glance.** A quarter arc over a faint track, on
  a 1.1s turn, replaces the breathing dash that a still frame could mistake
  for an empty radio; the header gained a hairline divider, the surface enters
  over 160ms on a stronger curve, and the surface falls back to a plain
  shadow when the host does not carry the elevation token.
- Added tests for placement, surface markup, footer trigger states, the
  waiting row dropping its clock, and the bundle no longer requiring a store
  module.

## 0.2.0 — 2026-12-02

The list now mounts on every shipped DSH, not just a locally built one.

- **Moved from `sidebar.running` to `sidebar.footer.action`.** The old seat
  exists only in a local `ui-sidebar` source tree: the published npm package
  (`0.2.2-rc.5`) and the desktop application (`0.1.1-rc.2`) both ship a
  `lib/client.js` that never declares it, so the plugin registered into a seat
  that was never created and rendered nothing — with no error to show for it.
  The footer seat is declared by every shipped sidebar.
- The section became a trigger row plus a surface. The foot holds one row with
  the running count; clicking it opens the list above the trigger, and Escape
  or a click outside closes it. An empty list closes the surface by itself.
- The count is on the trigger, so the sidebar answers "is anything running?"
  without opening anything. In the collapsed rail the row is one icon.
- The regression test asserts the injected seat is one every shipped
  `ui-sidebar` declares, so a future re-seat cannot silently mount nowhere.
- `engines.dsh` widened to `>=0.1.1-rc.2 <0.3.0-0`, matching the releases the
  footer seat is present in.

## 0.1.2 — unreleased (superseded by 0.2.0)

- A build whose served sidebar bundle declares no `sidebar.running` seat now
  says so once in the browser console after two seconds, instead of waiting
  silently with no section and no explanation.
- The message names the usual cause — a source tree that declares the seat but
  ships an older `lib/client.js` — and points at the rebuild command in the
  README's Troubleshooting table.
- The report is skipped on renderers without a declaration probe, where an
  absent seat and a late declaration are indistinguishable.

## 0.1.1 — 2026-12-02

- A row's elapsed time no longer opens against the instant of the previous
  mount when its Session starts after the list was first drawn: the tick
  refreshes the instant as soon as a clock appears.
- English plugin metadata reads like the other locales instead of repeating the
  package id.
- CI fails when the committed `lib/` artifacts drift from `src/`, and inspects
  the npm tarball on every run.
- The publish workflow keeps the built tarball as a downloadable artifact, so a
  release that stops at the npm handshake still produces the package.

## 0.1.0 — 2026-12-02

First public release.

- Adds the sidebar's **In progress** section: every root Session with work in
  flight or a pending human answer, as duplicate reference links above the
  sidebar foot.
- Pending rows lead the list and carry the attention mark and label; running
  rows follow, ordered by title and identity.
- The header folds the body, keeps the count, and remembers the fold across a
  reload.
- Long lists cap at 50 rows with one "N more" line; the body scrolls inside the
  sidebar instead of shrinking the session browser.
- Row time comes from `dsh-session-timer`'s `sessionTimer` projection when that
  plugin is loaded, and is omitted cleanly when it is not.
