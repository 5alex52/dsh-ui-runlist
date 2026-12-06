# dsh-ui-runlist

[![npm](https://img.shields.io/npm/v/dsh-ui-runlist?cacheSeconds=3600)](https://www.npmjs.com/package/dsh-ui-runlist)
[![npm downloads](https://img.shields.io/npm/dm/dsh-ui-runlist?cacheSeconds=3600)](https://www.npmjs.com/package/dsh-ui-runlist)
[![license](https://img.shields.io/github/license/5alex52/dsh-ui-runlist)](LICENSE)
[![ci](https://github.com/5alex52/dsh-ui-runlist/actions/workflows/ci.yml/badge.svg)](https://github.com/5alex52/dsh-ui-runlist/actions/workflows/ci.yml)
[![dsh](https://img.shields.io/badge/dsh-%3E%3D0.1.1--rc.2%20%3C0.3.0-4B5563)](https://github.com/deepseek-ai/deepseek-harness)
[![Awesome DSH Plugin](https://awesome-dsh-plugin.com/badge.svg)](https://awesome-dsh-plugin.com)


A **running-Sessions list** for the DeepSeek Harness sidebar: every Session with work in flight or a pending human answer, behind one trigger row in the sidebar foot. The Session keeps its own row in the session browser; the list adds a second link and moves nothing when you click it.

![The running-Sessions list above the sidebar foot: two Sessions in flight, each with its elapsed time](assets/running-sessions.png)

## Requirements

- **A shipped DSH.** The plugin occupies `sidebar.footer.action`, a seat every released `ui-sidebar` declares — both the npm package and the desktop application. (An earlier version bound `sidebar.running`, which exists only in some local source trees; see 0.2.0 in the changelog.)
- Node.js 22 or newer.
- DSH `>=0.1.1-rc.2 <0.3.0-0` (`engines.dsh`; the plugin manager checks it at install time).
- Optional: [`dsh-session-timer`](https://www.npmjs.com/package/dsh-session-timer) for the per-row elapsed time.

## Install

```sh
dsh plugin --profile web add dsh-ui-runlist
```

or straight from GitHub:

```sh
dsh plugin --profile web add github:5alex52/dsh-ui-runlist
```

Restart `dsh web` (or reload the page). No settings page and no configuration: the trigger appears in the sidebar foot as soon as one root Session is running or waiting for you.

## What the list shows

- **One row per Session**, not per folder: the browser keeps its grouped view, the section stays flat.
- **Only Sessions you can act on**: root Sessions that are running or that hold a pending interaction (a tool confirmation, a question, any domain request). Subagent children and blank New Session placeholders stay out, so the count matches what a person can act on.
- **Pending first, then running**, each group ordered by title and then by identity. The order never follows a timestamp, so a redraw cannot reshuffle rows under the pointer.
- **State at a glance**: the spinning ring marks work in flight, the amber dot and the *Waiting for you* label mark an answer the Session needs.
- **The count where you pass by**: the foot row shows the running count next to the label, so the sidebar answers "is anything running?" without opening anything. The row is drawn only while the list has rows; in the collapsed rail it is a single icon.
- **A surface, not a squeezer**: clicking the row opens the list above the trigger, clamped to the viewport with an 8px margin, so a narrow window or a moved sidebar cannot cut it off. Escape or a click outside closes it, and an empty list closes itself. The surface caps at `min(60vh, 520px)` and scrolls inside itself; past 50 rows the list draws the first 50 and one `N more` line.
- **Keyboard**: Arrow Down on the trigger opens the list and focuses the first row; Arrow Up/Down, Home, and End move between rows; Escape closes the list and returns focus to the trigger.
- **Optional time**: when `dsh-session-timer` is loaded, a running row shows the elapsed active time of its Session tree; a row that waits for you gives that slot to the *Waiting for you* label instead. Without that plugin the rows simply have no time.

Clicking a row opens its Session in the main column and closes the surface. Those are the only interactions; the plugin never moves, groups, or archives a Session.

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| No trigger row in the sidebar foot | Either no root Session is running or waiting — the plugin draws nothing until there is something to show — or the plugin is not loaded in this profile: `dsh plugin --profile web list`. |
| A running Session is missing | It is a subagent child or a blank New Session placeholder; both are intentionally excluded. |
| The same Session appears twice | Expected: the browser row plus the reference link in this section. |
| No time next to a row | `dsh-session-timer` is not installed or not loaded in this profile. |
| The count looks stale | Status arrives from the Host; a Session that just settled disappears at the next status publication. |

## Development

```sh
npm ci
npm run build        # writes the committed lib/client.js and lib/index.js
npm run typecheck
npm test
npm pack --dry-run   # inspect exactly what npm will upload
```

What is committed is what ships: `lib/client.js` (the `__ModuleLoader__` registration with the inlined stylesheet) and `lib/index.js` (the inert Host row) are build outputs kept in the repository. Run `npm run build` before committing.

For local development, put a symlink into your profile and add the row:

```sh
ln -s "$(pwd)" ~/.dsh/profiles/web/node_modules/dsh-ui-runlist
```

```yaml
# ~/.dsh/profiles/web/cordis.patch.yml
- insert:
    - id: ui-runlist
      name: "dsh-ui-runlist"
```

A rename must update the manifest name, the client module id, the patch row, and the profile symlink together; the client half mounts only when all four agree.

## License

MIT © 2026 5alex52.