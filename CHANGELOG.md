# Changelog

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
