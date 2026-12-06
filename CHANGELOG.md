# Changelog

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
