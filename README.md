# Battle Map

A geospatial visualization of code, PRs, and tickets. Files are buildings, folders are districts, open PRs are
toppers standing on the buildings they change, and Jira tickets hang off the PRs.

```
npm install          # pulls three.js
npm start            # the app: a world of cities, one per repo     -> http://localhost:4747
npm run mock         # try it with nothing connected: a pretend GitHub and a fake Jira
```

Battle Map is one app. It opens on a **world** where every repo is a small city on its own hex of land; click a city to go into its map (files as buildings, PRs standing on them, Jira tickets hanging off them), and add a repo by its URL with the **+** on a free hex. Nothing is cloned: repos are read through the [GitHub CLI](https://cli.github.com) (`gh auth login`).

**In the mock** (`npm run mock`) the world starts with one city, `acme/platform` (the built-in sample). Hover a glowing free hex beside it, press **+**, and add `acme/billing-api` or `acme/mobile-app`: they exist only in the pretend GitHub. Go in, track a teammate's PR (**+ TRACK PRS**), come back out with **ALL REPOS**, and the world shows what you track. The mock keeps nothing between runs.

Older single-map modes still work: `npm run sample`, or `battlemap --repo ~/code/my-project --prs prs.json`.

Needs Node 20+. `npm link` gives you a global `battlemap` command.

## What you see

![Isometric overview](docs/screenshots/overview.png)

* **Footprint** = lines of code, exactly, on one scale for the whole city, and never a sliver (no side is more than 1.6 times the other). **Height** = complexity. **Colour** = the neighbourhood: each folder takes a tint near its parent's. Same file list, same map, every time.
* **A city, not a chart.** Folders are blocks: sub-folders first, then files, each in name order, wrapped into rows. Wide roads separate the top-level districts, narrower ones the folders inside them, and whatever a folder does not use is parkland with trees, so you can find a district by its gaps. The city is as big as its files need and is not always a rectangle.
* **Buildings.** Every file also gets a look of its own, derived from a hash of its path: a shade inside its folder's colour, a silhouette (block, stepped, crown, L-shape, tower on a podium, terraced slabs or twin towers), a wall material (concrete, brick, stone or steel), a window pattern with its own window size, share of lit windows and warm glow, and a rooftop detail (antenna, water tank, vents). Each building also keeps a margin of its own inside its lot, so there are gaps and a mix of widths, like blocks of a city. The same file always looks the same, so neighbours in one folder are easy to tell apart without reading labels, and the folder colour still reads from far away. A short **index code** on each roof (`C-14`) gives people a name to say out loud: "look at C-14". It also shows in the hover tip and the file bar. Footprint still follows lines of code and height still follows complexity.
* **Toppers.** Each PR that touches a file raises a column on that roof. Its **width** is the share of the file the PR changes (at least 20%, so one-line edits still show), and two PRs on one file split the roof. Its **height** is lines changed (adds + dels) on one global scale, so any two toppers on the map compare by eye. Layers > Spires switches the height scale between square root (default), linear and log, and the width between "Share of file" and "Slim".
* **Construction sites** (Layers > Buildings > Buildings; Plain and Colours keep the toppers). One rule keeps them comparable: **height is lines, on the one global scale the toppers use**. A PR that adds code to a file puts a **tower crane** on its roof, in the PR's status colour so it matches the flag. The whole crane is scaled by the lines added, whatever the file or roof, so 9 lines is the same small crane everywhere and 400 lines a big one. The flat **pad** under it is the share of the file changed (at least 20%), so that fact is still there without bending the size. A PR that **deletes** lines adds a **red-taped floor** stack, an emptied open frame with an X of tape on every face, as tall as the lines deleted on that same scale (one floor is 2.4 units, up to 24). **Focus a PR** and each of its files shows the change in the style you pick under Layers > Focused PR (which every building style offers: on Plain and Colours the overview keeps its toppers and only the focused PR changes, with the classic **Hunks** stack as their automatic choice). **Crates** (the default) is a yard on the roof: **additions on the left** as a solid stack of green crates on a pallet, **deletions on the right** as a rubble heap in a red skip. Both sides have the same footprint, the same baseline and the same 2.4-unit level height, and each is as many levels as its lines need on the one scale, so how much was added against how much was deleted is two stacks you can count; a side with nothing in it shows just its flat pad. **Facade** draws the additions as green scaffolding up the building's walls (with a ring in the PR colour on top, as high as the lines added, up to the building's fully walled height) and the deletions as red-taped floors on the roof. **File** makes the building the file: line 1 at the roof, the last line at the ground, and each hunk a green (added) and red (deleted) **belt** around the building at its place in the file, as thick as the share of the file it covers, following the tiers of the silhouette, with a ruler up one corner. It answers where in the file and how much of it; hunks may carry an optional `start` line (in the new file) to be placed exactly, and without it they are spread evenly in file order. Every other PR turns to glass. Two PRs on one roof, two cranes.
* **New, moved and deleted files.** The map is the default branch, so a file a PR *creates* is not on it yet. The map makes room for it: an empty **green scaffold** stands where the building will go, as big as the file will be (its lines set the footprint, the same rules as every building). A file a PR *moves* gets **yellow scaffolding** wrapped round its old building and an empty yellow scaffold at its new home, joined by a dashed arc; and a file a PR *deletes* is **condemned**: a see-through red shell in the building's own shape (every tier), a big red X of tape across the roof, red tape in an X down every wall, and rubble beside it. It deliberately has no red rings, so it cannot be mistaken for the red belts of a file's deleted lines. These show for every tracked PR whether or not it is focused, and the map is laid out with all of them in it, so nothing moves because you looked at another PR; it only changes when the set of tracked PRs does. The PR panel tags each file NEW, MOVED or DELETED. (GitHub's file change types come from one GraphQL request for twenty PRs, plus one call for a PR that renames something, to learn the old name.)
* **PRs on other bases.** The map is the latest default branch, and the app does not interpret a rebase for you; it picks the map that makes a PR's own paths true and says which it chose. A PR that is up to date, or behind with no conflict, is drawn on the latest map; where its target has since moved or deleted a file it touches, the edit stands on the file's new home and, once you focus the PR, a **ghost shell outlined in the PR's colour** marks the old place, with a dotted trail to where the edit landed (nothing is reserved for it on the overview). A PR behind with a conflict can be viewed there, or on **its own base** (the map as it was where the PR branched) with a button in its panel. A **stacked PR**, or one aimed at another branch, is always drawn on its own base (the parent's branch), alone, under a big banner that says the base has changed. A PR so far behind that what its target changed cannot be read in full (a 40-PR or 300-file limit, or a failed lookup) is **not drawn**: it stays tracked and still notifies, its flag waits under NOT ON THE MAP, and its panel says why. A thin orange frame on a roof, only while a PR is focused, means its target changed that file too.
* **Contested files** (two or more PRs) get a static amber frame around the roof.
* **Focus a PR** (tap a card, flag or topper). Its columns split into hunks: red for deleted lines, green for added, heights proportional to lines. Every other PR turns to glass. Per-file `+n -n` floats over each topper and the left panel lists every file with a green/red bar. Moving dotted lines run from the flag to every file it touches.
* **Flags** are PRs, and each fact has its own channel so they can be told apart from far away: the text is the PR number, ring colour = status, fill = author, the corner emblem (shape and hue) = epic, gold pulse = needs you. Every PR in one epic wears the same emblem. **Fog of war** dims files nobody is working on.
* **Alerts** (flag icon) are drift between PRs and Jira: ticket Done but PR open, ticket To Do but PR up for review, ticket In Review with no PR, PR with no ticket key, ticket key that Jira does not know, and files two PRs fight over.
* **KEY** (corner button) explains every shape and colour.

![A PR whose files main moved, focused: ghost shells and dotted trails to where the edits landed, the base section in the panel, and a stacked PR waiting under NOT ON THE MAP](docs/screenshots/ghost.png)

![A focused PR with hunks](docs/screenshots/hunks.png)

![Crates and a skip for a focused PR](docs/screenshots/scaffolding.png)

![The file as a building, with belts for the hunks](docs/screenshots/belts.png)

### Layers

The three-sheets button in the corner opens the view and spire options: **2D**, **Isometric** (default) or **3D**; topper width and height scale; dotted lines for the selected PR, all PRs or none; fog of war, file names and PR flags.

**Buildings** (Layers menu) has three styles: **Plain** (one shade per folder, as before), **Colours** (each file gets its own shade inside its folder's family) and **Buildings** (the default: colours, silhouettes, windows and rooftop details). Under it: *Hue spread* (how far shades wander from the folder colour, 0 to 50 degrees), *Window density*, *Shape variety* (1 gives plain boxes, 7 uses every silhouette), *Height boost* (one multiplier for every building, so tall still means complex), *Wall textures* (brick, stone and steel; off leaves plain walls), **Reshuffle hash** (a new shuffle re-rolls every file's look and index code) and *Show index codes*. The choices are saved in the browser. On a roof with a PR, toppers stand on the real roof (the top step, the crown, or the tall half of an L) and the rooftop detail is left off, so toppers stay the most visible thing on the map. Windows and wall textures are painted by a shader, anti-aliased, and fade to an average colour when too small to see, so they never shimmer and cost no extra draw calls. A window's size is rolled once per building and then tiles across each wall.

![Layers menu](docs/screenshots/layers.png)

![Hashed buildings up close](docs/screenshots/buildings.png)

![3D view](docs/screenshots/3d.png)

Controls: left-drag pan, right-drag rotate (3D only), wheel zoom to cursor. Touch: one finger pans, two fingers zoom (and rotate in 3D). `Esc` leaves focus.

## Jira

Settings (gear) > Jira.

| | Data Center / Server | Cloud |
|---|---|---|
| Auth | Personal access token, `Authorization: Bearer` | Email + API token, Basic |
| REST | v2 | v3 (`/search/jql`) |
| Token from | Profile > Personal Access Tokens | id.atlassian.com > Security > API tokens |

* **Base URL** includes any context path (`https://host/jira`).
* **Which tickets**: a board's active sprint, or a JQL override, or `project in (KEYS) AND statusCategory != Done`. Tickets that PRs mention but the query misses are fetched by key.
* **Linking**: a PR links to a ticket when its title or branch matches the key pattern (default `[A-Z][A-Z0-9]+-\d+`) or when the PR sets `ticket`.
* **Fields**: Epic Link, Story Points and Sprint ids differ per site. "Detect fields" fills them in.
* **From the app** you can move a ticket to another status and comment on it (focus panel).
* The token is stored in `~/.config/battlemap/config.json` (mode 0600) and **never sent to the browser**; the UI only learns that one is set. Environment variables override the file and lock the field: `BATTLEMAP_JIRA_URL`, `BATTLEMAP_JIRA_TOKEN`, `BATTLEMAP_JIRA_EMAIL`, `BATTLEMAP_JIRA_DEPLOYMENT`, `BATTLEMAP_CONFIG` (alternate file).
* Jira down or rate limited: the last good data stays on screen and the Jira pill turns amber or red with the reason and a hint.

### Mock Jira

`battlemap --mock-jira [--mock-flavor server|cloud]` starts a fake Jira (default port 4748) and points the app at it for the session. Nothing is saved. It enforces auth (token `mock-token`, email `me@example.com`), paginates, supports a JQL subset, board and sprint endpoints, transitions, comments, field discovery, and has deliberately mismatched tickets so the Alerts panel has something to say. Poke it:

```
curl -X POST localhost:4748/__mock/chaos -d '{"mode":"500"}'   # off | 500 | 429 | 429-once
curl -X POST localhost:4748/__mock/reset
```

To point the real settings form at it: Data Center, `http://127.0.0.1:4748`, token `mock-token`, board 7.

## Feeding it PRs

Your existing integration writes a file or posts JSON:

```
battlemap --prs prs.json                 # reloads on change
curl -X POST localhost:4747/api/prs -H 'X-Battlemap: 1' -H 'Content-Type: application/json' -d @prs.json
```

```json
{ "prs": [{
  "id": "#2291", "number": 2291, "url": "https://github.com/org/repo/pull/2291",
  "title": "ENG-412 Proration engine rewrite", "branch": "maya/ENG-412-proration",
  "author": "maya", "ticket": "ENG-412",
  "status": "review_requested | re_review | changes_requested | ci_failing | ready_to_merge | draft | merged | closed",
  "files": [{ "path": "packages/core/domain/pricing.ts", "add": 420, "del": 310,
              "hunks": [{ "add": 30, "del": 2 }, { "add": 12, "del": 5 }] }]
}]}
```

Also optional: `createdAt` and `updatedAt` (ages and sorting), `headSha` (so pushes are noticed exactly), `mine` (true for your own PRs), and `waitingSince` (when the PR started waiting on you: for your own PR, its oldest unaddressed comment; for someone else's PR in re-review, when you were asked to review again; without it, `updatedAt` stands in). `base` is optional: `{ ref, mergeable, mergeState, behind, mergeBase }` (`behind`: how many commits the target has that the PR does not; `mergeBase`: the commit where the PR and its target last agreed), the branch the PR targets and GitHub's two verdicts (`MERGEABLE`/`CONFLICTING`/`UNKNOWN`; `CLEAN`/`DIRTY`/`BEHIND`/`BLOCKED`/...). A file may also carry `since`: `{ change: 'removed' | 'moved' | 'modified' | 'added', to? }`, what the target did to it since the PR branched (`base.sinceCut` when GitHub cut that list short at 300 files, so a missing `since` then means "not seen"). The map only reports these facts; it does not interpret a rebase or a merge. `hunks` are optional and in file order; without them focus mode estimates a plausible split that still sums to the file totals (marked "estimated"). `ticket` is optional. Whether a PR "needs you" is decided in `server/snapshot.js` `needsReason()`; change it there.

## Layout

```
bin/battlemap.js        CLI
server/                 config, Jira client + mock, snapshot join and insights, local repo scan
server/watch.js         what is tracked: picks, author and path rules, ended PRs (pure matching, tested)
bin/battlemap-sync.js   CLI: write the PR feed from GitHub / GitHub Enterprise
server/providers/       code-host adapters for the sync (github.js)
server/feedwatch.js     reload the feed file when it changes, even when replaced atomically
server/notify.js        notifications and policy: what happened to a tracked PR, what you want to hear (pure detection, tested)
deploy/                 systemd units, an installer and a crontab line
web/layout.js           deterministic street-grid layout (pure, tested)
web/ground.js           road bed, lawns and trees        (pure, tested)
web/spires.js           spire + hunk geometry plan       (pure, tested)
web/filters.js          filter, sort and age model       (pure, tested)
web/sigil.js            flag number, author colour, epic emblem (pure, tested)
web/scene.js            Three.js: instanced meshes, camera, overlay
web/main.js             panels, settings, Jira actions
```

`npm test` runs the suite (Jira client against the mock, server and security, layout and spire maths, flag sigils, a scene wiring smoke test). `npm run e2e` drives the real UI in Chrome against the mock (needs Playwright).

## Filtering and sorting

![The filter and sort panel, with the tray sorted by how long each PR has been open](docs/screenshots/filters.png)

The **FILTER** chip opens a panel (or press `/` to jump straight to the search box). Everything in it is one model, so the tray, the header count and the map always agree about what is hidden:

* **Search** title, author, PR number, ticket key, branch or epic. Every word has to match.
* **Authors** (any of the ones you pick) and **status**, with how many PRs each has. Useful when there are no epics, or epics are not the useful cut.
* **Age.** *Open for at least* (since the PR was created) and *Quiet for at least* (since its last update) find the old and the neglected. A PR with no date never matches an age filter.
* **Sort** only changes the order of the cards in the tray; it hides nothing. The choices are needs attention first (the default), open longest, newest, recent activity, quiet longest, biggest change, and author. Merged and closed PRs always sink to the end.

  **Needs attention first** puts the PRs in this order, each group by PR number where it is otherwise a tie:

  1. **Waiting on us.** Someone else's PR in re-review, or one of ours with comments we have not addressed (a review or comment from someone else since our last push). The longest wait comes first, and on a close call (the same six hours) ours comes first. A card in this group says how long it has waited (`waiting 3d`).
  2. **Everything else that needs us**: a first review request, our own PR ready to merge, our own red CI. The **oldest PR** first, whatever the age of the request, as a nudge to get the oldest things closed.
  3. **Red CI** on someone else's PR.
  4. **The rest.**
  5. **Drafts**, at the back: they are allowed to be broken.
* The **Needs me** chip and the epic chips are part of the same model. *Needs me* means a PR of yours that is red or ready to merge, or anyone's PR waiting on your review.

Each card shows how old the PR is (`3d`, `2w`) next to the author, and clicking `@author` in a PR's panel shows only that author. Your choices are remembered between visits.

**Raise flags by age** (Layers menu) lifts old PRs on taller poles, so the ones that have been open longest stand out on the map; it grows with the square root of the age, so a week and a month both read.

## Notifications and alerts

![The notifications panel: new commits, a re-review request, red CI and a recovery](docs/screenshots/notifications.png)

The **bell** collects what happens to the PRs you track, so you do not have to watch the map. Three kinds, as you would want them:

* **New commits**: the PR's head commit changed (with `battlemap-sync` that is the commit sha; without one, its files or their sizes changed).
* **Re-review requests**: someone who already reviewed was asked to look again.
* **CI status**: CI went red, or recovered.

Each shows what happened, to which PR and when; click one to jump to the PR. A badge counts what you have not looked at yet, and a toast tells you when something arrives while the page is open. **Clear** one, or **Clear all**.

Notifications are worked out on the server by comparing each tracked PR with how it was last time, so they keep arriving while the browser is closed, and a change that happened while the server was down is announced when it starts. A PR seen for the first time, or a restart where nothing changed, announces nothing.

![A PR's notification menu: re-review follows the default (off, greyed), CI is overridden](docs/screenshots/notify-pr.png)

**You decide what you hear about, in two layers, with one rule for every PR (yours included).** The three switches at the top of the bell panel are the **defaults**: new commits, re-review requests and CI status. Any PR can **override** each kind for itself: open the PR and use the bell in its panel. Each kind there shows what will happen; a greyed row means it is following the default (and shows that default), and the lock beside it unlocks an override that you can then set on or off. An override wins over the default in both directions, so you can turn everything off by default and still hear everything about one PR (**Hear everything**, **Mute all** and **Reset** are shortcuts for all three kinds). A few things always hold: changing a default never changes any PR's overrides, locking a row again puts the PR back on whatever the default is at that moment, and an event that happens while a kind is off is dropped, not saved up, so switching it back on never replays old news.

**Alerts** (the flag icon: ticket Done but PR open, PR with no ticket, and the rest) can be silenced one at a time with the ✕, or all at once. Silenced alerts move to a list you can reopen to restore them. That is the way to stop seeing, say, "no ticket key" on a PR that will never have one.

Notifications, your defaults and per-PR overrides, and silenced alerts are saved next to the config as `config.notify.json` (mode 0600), except under `--mock-jira`. Desktop (system) notifications are not part of this; it is in-app only.

## Install

Pick one. All of them run the same thing: `battlemap`, the world of cities below, on http://127.0.0.1:4747. They read GitHub through the [GitHub CLI](https://cli.github.com) (`gh auth login`; for Enterprise `gh auth login --hostname ghe.example.com`), so Battle Map never handles a token, and nothing is ever cloned.

| | what you get | needs |
|---|---|---|
| **AppImage** (Linux) | one file with its own Node: `chmod +x Battle-Map-*.AppImage && ./Battle-Map-*.AppImage` | nothing |
| **`.deb`** (Debian, Ubuntu) | `sudo apt install ./battlemap_*.deb`: a `battlemap` command and a menu entry | `nodejs` 20+ (declared) |
| **Local web** (any Linux) | unpack `battlemap-*-linux-x64.tar.gz`, run `./install.sh`: installs under `~/.local`, adds a menu entry and a systemd user service so the page is always there. No root. | Node 20+ |
| **Windows** | `Battle-Map-*-Setup.exe` (unpacks to `%LOCALAPPDATA%\Battle Map` and starts), or the portable `Battle-Map-*-win-x64.zip` (run `Battle Map.cmd`) | nothing |

Launching it twice just opens the page again. `battlemap --stop` stops what the launcher started (Linux); the service version is `systemctl --user stop battlemap`.

**Build them yourself** (a checkout with `npm ci` done; the Node, AppImage and SFX pieces are downloaded once, pinned by SHA-256, into `packaging/.cache`):

```
npm run package            # everything below that your machine can build, into dist/
npm run package:appimage   # needs mksquashfs (squashfs-tools)
npm run package:deb        # needs dpkg-deb (and fakeroot, if you are not root)
npm run package:tarball
npm run package:win        # needs 7z (p7zip-full); builds on Linux, but only runs on Windows
```

The Windows setup is a self-extracting archive (7-Zip's SFX stub): it has been built and inspected but not run on a Windows machine yet.

## All your repos on one map

Battle Map's first page is the **world**, and there is no separate mode to turn on: every repo is a small city on its own hex of land, the cities sit side by side, and nothing connects them. A city's hill gets a biome (meadow, forest, desert, tundra, volcanic, savanna, marsh, alpine) from a hash of its `org/name`, so a repo always grows the same plot.

![The world: four cities on their hills, the hovered one showing its numbers](docs/screenshots/world.png)

* **Every repo has a card** along the bottom, like the PR cards: its name, a badge for how many PRs need you, and three numbers: how many PRs you are *tracking* there, how many *you* have open, and how many *need action*. Pointing at a city lights up its card; click a card to expand it in place (details, **GO IN**, **FORGET**) while the others stay in reach. **Click a city** to go in (the full map you know, for that repo), and the **ALL REPOS** button brings you back. The numbers come from one light `gh pr list` per repo; a city's PRs are only read in full, and kept fresh, while you are in it.
* **Drag a city** onto another free hex to move it. The map keeps itself together: a city can only move to an empty hex that touches another city, and never in a way that splits the group in two. Layout is saved.
* **Hover a glowing free hex** (the faint ones beside the group) and press **+** to add a repo by URL (`https://github.com/org/repo`, `org/repo`, or an Enterprise URL). **Nothing is ever cloned.** The city is built from what GitHub says about the default branch (`gh api`: the file tree), so file sizes are estimates (about 38 bytes to a line) and the map says so. Jira is shared by every city, and each city has its own tracking rules, picks and notifications.
* **Forget** (on the expanded card, asks twice) removes a city and its saved state.
* **Any repo, any size.** A city is drawn from at most a few hundred of its biggest files (fewer as the world fills up), buildings have a ceiling however big a file is, and bad or odd paths and sizes are cleaned or dropped, so a repo with a hundred thousand files costs the same to draw as one with ten.

```
battlemap                            # data in ~/.local/share/battlemap  (--data DIR to change it)
battlemap --demo --mock-jira         # the pretend GitHub and fake Jira (what `npm run mock` runs)
```

`--sample`, `--repo` and `--prs` still open a single map, as before.

## Running it for real

Everything above works from a file you feed it. To keep a map of a real repo live, with a cron job or systemd timer doing the feeding, you need three things: the code, a feed, and something to keep both fresh.

**1. A checkout to map.** A dedicated clone is best, because the timer below runs `git pull --ff-only` in it and you do not want that touching your working copy:

```
git clone git@github.com:org/repo.git ~/.local/share/battlemap/repo
```

**2. The feed, from GitHub or GitHub Enterprise.** `battlemap-sync` asks the [GitHub CLI](https://cli.github.com) for the open PRs and writes the feed file. `gh` does the login, so Battle Map never handles a GitHub token:

```
gh auth login                                  # for Enterprise: gh auth login --hostname ghe.example.com
battlemap-sync github --repo org/repo --out ~/.local/share/battlemap/prs.json
battlemap-sync github --repo org/repo --host ghe.example.com --out ...      # Enterprise
```

It maps each PR to a status (draft, red CI, changes requested, approved and green, re-review, review requested), marks the ones you opened as yours, works out exactly how long the PRs waiting on you have been waiting (for your own PRs and anyone's in re-review it reads their GitHub timeline: when you were re-requested for review, or when someone else's review or comment came in after your last push; twenty PRs per request, up to 100 PRs), and also includes PRs merged or closed in the last two days (`--ended-days`) so they show as MERGED or CLOSED instead of just vanishing. It writes the file atomically and, if GitHub cannot be reached, leaves the old file alone: a failed run never empties your map. Files per PR come from `gh`, which caps very large PRs; hunks are estimated.

**3. Keep it fresh.** The server reloads the feed whenever the file changes (including when it is replaced atomically), and `--rescan <seconds>` re-reads the checkout so new and changed files appear.

```
battlemap --repo ~/.local/share/battlemap/repo --prs ~/.local/share/battlemap/prs.json --rescan 600
```

To have that run by itself, with the feed refreshed every two minutes (and the checkout pulled), install the systemd user units:

```
deploy/install-systemd.sh --repo org/repo [--host ghe.example.com]
```

It writes `battlemap.service`, `battlemap-sync.service` and `battlemap-sync.timer` with absolute paths filled in, then enables them. Open `http://127.0.0.1:4747`. Logs: `journalctl --user -u battlemap -u battlemap-sync`. For a user service to keep running after you log out: `loginctl enable-linger $USER`. Without systemd, `deploy/crontab.example` has the one cron line that refreshes the feed.

Notes: it is one repository per feed. It binds to localhost and has no login, so leave it that way. Your tracking choices live in `~/.config/battlemap/`, not in the feed, so refreshing never loses them.

## Choosing what to track

![Opt-in tracking: the WATCHING pill, cyan rims on watched files, and a rule tag on each card](docs/screenshots/tracking.png)

The feed is the pool of everything open; the map only draws what you track, so a busy monorepo stays readable. Your own PRs (Settings > Display > Identity) are tracked by default, and you can stop tracking any of them from its panel. Everything else is opt-in, from **+ TRACK PRS** at the end of the PR tray:

* **By link.** Paste a PR URL, `#123` or a number. If the PR is not in the feed yet, it is tracked as soon as it shows up.
* **By author.** "Track everything maya opens", from the list or a rule.
* **By path.** "Track any PR that touches `packages/billing/`". A plain path covers that file or folder, `*` stays inside one folder, `**` crosses folders. You can also click a file on the map and choose WATCH FILE or WATCH FOLDER. This is the one for teams that own part of a repo.
* **From the list.** Every untracked open PR, most recently updated first, with a filter by text and author.

![The track dialog: link, rules with live counts, and the untracked PRs in the feed](docs/screenshots/track-dialog.png)

**Reminders, so rules never surprise you.** A cyan `◉ WATCHING` pill at the top lists your rules (click it to edit them). Every file a path rule covers gets a cyan rim on the map, even with no PR on it (Layers > Mark watched files turns that off). A PR that a rule tracked carries a cyan tag naming the rule, and a toast says so when a rule newly pulls PRs in.

**Stop tracking** from the focus panel. A PR you stopped tracking stays off even if a rule still matches it; tracking it again by hand clears that.

**Ended PRs.** When a tracked PR merges, closes or drops out of the feed, it stays in the tray as a dashed MERGED or CLOSED card until you press DISMISS. A PR that left the feed is shown as CLOSED because the feed does not say whether it merged; a feed that sends `"status": "merged"` or `"closed"` gets the exact word. Ended PRs are not drawn on the map and do not raise Alerts. Rules never pull in a PR the feed already lists as merged or closed; only PRs you picked, or that were open and tracked a moment ago, get an ended card. Because "left the feed" means "ended", send every open PR on every update.

**Everything in the feed** (the toggle at the top of the dialog) turns opt-in off. That is also the default for the built-in sample, so the demo is not empty; the first real feed switches to opt-in.

Your choices are saved next to the config as `config.watch.json` (mode 0600), along with which PRs were open, so one that merges while the server is down still gets its card on the next start. Nothing is written under `--mock-jira`, and the built-in sample is never remembered. Rules are evaluated on the server, so they also apply to PRs that are opened later.

## Security notes

Binds to 127.0.0.1. Writes need an `X-Battlemap` header and a matching Origin, and the Host header is checked, so a web page you visit cannot drive it. There is no login: do not bind to a public address.

## Development

```
npm install      # also installs Playwright, which the e2e tests and screenshot script use
npm test         # unit + server + scene wiring tests (no browser needed)
npm run e2e      # drives the real UI in Chrome: Jira panels against the mock, then PR tracking end to end
```

The e2e tests need Chrome (set `CHROME` if it is not at `/usr/bin/google-chrome`); they render WebGL in software, so they work on a machine with no GPU. They write scratch files to the system temp directory; set `TMPDIR` to put them elsewhere. CI runs both `npm test` and `npm run e2e`.

`web/layout.js` (the city), `web/ground.js` (its roads, lawns and trees), `web/spires.js` (diff layer plan) and `web/sigil.js` (flag identity) are pure and unit tested; `web/scene.js` is the Three.js glue. `server/watch.js` (what is tracked) is pure and unit tested too.

The screenshots above are generated, not hand-made. `e2e/shot2.mjs` runs against the mock Jira and sets up the scenes itself:

```
SHOTS_DIR=docs/screenshots node e2e/shot2.mjs shot:overview
SHOTS_DIR=docs/screenshots node e2e/shot2.mjs feed:sample rule:author:kofi rule:path:packages/core/domain/ pick:#2279 feed:sample-without-#2284 wait:2500 shot:tracking
```
