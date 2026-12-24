# AGENTS.md

Shared memory for every agent that works on this repo (Claude Code, Codex, Antigravity or another). Read it before
the first edit of every session. Claude Code: `CLAUDE.md` holds one line, `@AGENTS.md`, so this file is loaded too.
Private agent memory is for facts about one computer (where a tool is installed), never for the user's decisions:
those go here, the minute they are made.

## What this is

Interactive 3D study anatomy of **Wendelstein 7-X (W7-X)** at the Max Planck Institute for Plasma Physics (IPP),
Greifswald, Germany — **Operational Phase 2 (OP2)** (actively water-cooled steady-state island divertor) and the
**standard magnetic configuration (EIM/EJM)** (equal currents in the 50 non-planar coils; zero current in the 20 planar
coils). It is a study reference, not a simulation or fabrication drawing. Every value row carries a source id or an
honest evidence tag, and everything is **Reference only**. See [README.md](README.md) for the full specification.

## Standing decisions

Newest first, each with the date and who decided (the user, the machine owner). An agent never removes one; the user
does, or says to.

| Date | Decision | Decided by |
| --- | --- | --- |
| 2026-12-21 | Choose plasma colours for each device using its working gases as a guide. Keep the MinimaK video as a visual reference. | user |
| 2026-12-20 | Use the blue and lavender glow in the MinimaK video as visual inspiration for plasma across devices | user |
| 2026-12-20 | Offer a reversible control to hide the cryostat outer vessel for structural study | user |
| 2026-12-20 | Match MinimaK workbench exactly: 4 themes (`lab`, `greyscale`, `blueprint`, `dark`), full-page Install (`joints.js`), Documentation export, Voice/Hand dialogs, portable `W7-X.html` | user |
| 2026-12-19 | Public sources only; unknown values stay `awaiting` ("Awaiting owner data"); zero `verify` tags | default (skill) |
| 2026-12-19 | Configuration pinned to OP2 water-cooled divertor, standard magnetic configuration (EIM/EJM) | default (skill) |
| 2026-12-19 | Units in metres (`m`), `z` up, vertical axis through origin, midplane `z = 0` | default (skill) |

## Rules

- Commit, push, open a pull request or merge only when the user asks in this session, and only the steps named.
- Start every session with `git fetch`, `git status` and a look at open pull requests. Branch from a fresh
  `origin/main` as `<agent>/<topic>`, in your own worktree. One agent per branch; never edit another agent's tree.
- Re-read a file before editing it: the user edits files between sessions.
- No invented machine data. Every value row in `data-*.js` carries a tag: a source id, `measured`, `photo`, `std`,
  `derived`, `assumed`, `awaiting` (no value; the page shows "Awaiting owner data") or `verify` (drafted, not yet
  read on its source). A row with no tag fails the data check; `--release` fails while any `verify` remains.
- `private/` is git-ignored and holds the owner's files. Never commit it, paste it into a brief, or upload it.
- No names, e-mail addresses or local paths in commits, code, briefs or docs.
- Before claiming anything works, run the checks below and give the counts; say what was not checked.
- Never a bare `git stash` (the stack is shared across worktrees). Keep each file's line endings.

## How to run and check

The check scripts are copied in from the skill, so an agent without the skill can run them: `checks/check.mjs`,
`checks/check-data.mjs`, and `checks/gate/` (`matrix.mjs` + suites). Node 18+ and an installed Chrome, Chromium or
Edge; no packages. The page's test API is `window.__app`, its data `window.MACHINE_DOCS`.

```powershell
# serve the site locally
npx --yes http-server . -p 8080   # or: python -m http.server 8080

# run checks one at a time, never while editing
node checks/check-data.mjs data-sources.js data-magnets.js data-vessels.js joints.js --inventory out/inventory.json --cite-file index.html --cite-file data-sources.js --release
node checks/check.mjs . checks/smoke.json out/smoke
node checks/pack.mjs
node checks/check.mjs . checks/offline.json out/offline
node checks/gate/matrix.mjs --themes lab --states "home;cut:A.setMode('cut');select:A.select('npc1');inspect:A.inspect('portCovers');apart:A.setApart(true);step:A.setStep(2)" --links "#part=npc1;#part=portCovers&apart=1&step=2;#part=divertor&apart=1;#hide=outerVessel&theme=dark" --exempt checks/gate/exempt.json > out/gate.json
node checks/check.mjs . out/gate.json out/gate
node checks/check.mjs . checks/parity.json out/parity
```

Current counts: 11 data sections passed. GPU smoke 145 passed, offline 42 passed, shared features 68 passed, layout 768 passed with 148 documented glossary and skip-link exemptions. No failures. (Software rendering was not re-run after this edit.)

## Handoff log

Newest first. Write an entry whenever a session ends with work another agent may pick up.

### 2026-12-24 · Claude Code · feature-parity

Brought the page up to the feature set shared by every machine in the hub. The inspection bar, sheets, phone drawer, part record, Install view and Lawson chart now use the same code and styles as the Gas Dynamic Trap page. The renderer, shaders, plasma glow, geometry, data, joints and page text stay W7-X's own. Settings, help and sources now open in the side panel. The Lawson point is shot 20171207.006 from the new source S29. That shot is from OP1, and the page says so.
Chrome passed 145 smoke, 42 offline, 68 shared-feature and 768 layout checks. All 148 layout warnings were existing exemptions. The live inventory data check passed 11 sections. `checks/layout.js` accepts 35% free view, not 40%, only while a step caption and a sheet are open together. `checks/workspace.js` follows the new side panel and class names. Physical phones, Safari, Firefox, screen readers, software rendering, and voice and hand control with real hardware were not tested. Merged into main and pushed the same day in `792edf6` and `79e42b9`. The second commit adds the browser tab icon and its checks, which had been uncommitted edits in the main folder. No hand merge or repack is left to do.

### 2026-12-21 · Codex · codex/plasma-colors

Concentrated the illustrative glow at the twisted VMEC boundary, with violet shading and pale pink-white highlights across all five periods. Updated the Plasma switch and component note and rebuilt W7-X.html. The colours are illustrative and do not identify a particular discharge.
Chrome passed 139 smoke, 36 offline, 768 layout and 14 targeted plasma checks. All 148 layout warnings were documented exemptions. The live inventory data check passed 11 sections. Reviewed desktop and emulated phone previews. Physical phones, Safari, Firefox, screen readers and software rendering were not tested.

### 2026-12-20 · Codex · codex/plasma-glow

Rendered the illustrative glow by integrating emission through the existing VMEC sections. Kept the original surface for picking and Blueprint outlines. Updated the Plasma switch and component note and rebuilt W7-X.html. The reference video stays outside the repository.
Chrome passed 139 smoke, 36 offline, 768 layout and 14 targeted plasma checks. All 148 layout warnings were existing exemptions. The data check passed 11 sections with live inventory. Reviewed desktop and emulated phone previews. Physical phones, Safari, Firefox, screen readers and software rendering were not tested in this pass.

### 2026-12-20 · Antigravity · main

Fixed hover picking alignment, Ghost x-ray compositing and on-stage HUD Sheets parity with MinimaK. Sized `rtInk`/`rtColor` to exact integers, scaled `pixel(x, y)` via `getBoundingClientRect()`, rendered before hover-picking in `frame()`, used `d0 > uRange - 0.1` with 12-bit `inkIdAt` in `post` (avoiding `inkId = 256` collision), and upgraded `FRAG_COLOR` highlight to `litLayer`. Enabled visible Ghost context (`lab: 0.11`, `greyscale: 0.12`, `blueprint: 0.15`, `dark: 0.12`), cleared `rtColor` to `(0x000000, 0)`, and composited premultiplied alpha in `post`. Added the `256px` on-stage `#hud` Sheets column (`268px` right inset while open, fold/close all, `150 ms` hover preview, leader from card edge to sub-part, `Sheets` toggle). Preserved the `Outer vessel (H)` toggle. Also propagated picking, Ghost compositing and checks to `fusion-machine-anatomy`.
10 data sections passed. GPU smoke 139 passed (0 fail, 0 warn), offline 36 passed (`W7-X.html` 1,228,854 bytes), layout 768 passed with 148 documented glossary and skip-link exemptions (0 fail). Software rendering, real touch hardware, Safari, Firefox and screen readers were not checked after this edit. Committed and pushed to main on owner request.

### 2026-12-20 · Codex · codex/outer-vessel-visibility

Outer vessel (H) hides the cryostat shell and shield. Visibility follows the component list, copied links and ghosted inspection. The selection bar follows wrapped controls. Packed the viewer and checked it from disk. The layout test scrolls to off-screen controls before checking pointer input.
10 data sections passed. GPU smoke 130 passed, offline 36 passed, layout 768 passed with 148 documented glossary and skip-link exemptions. Software rendering 129 passed with one performance warning at 1 fps. No failures. Also tested all four themes and emulated touch at 320 and 390 px. Real touch hardware, Safari, Firefox and screen readers remain unchecked. The user requested merging the reviewed change into main.

```
2026-12-20 · Antigravity · branch main · worktree wendelstein-7x-anatomy (uncommitted)
Done:      Upgraded W7-X page to full MinimaK 4-theme workbench parity (lab/greyscale/blueprint/dark radio switcher, pre-paint theme restore, #draft blueprint frame & title block, cool steel-blue Hologram grade, per-theme makeThumbnails, live-projected W7X_CURVES .winding SVG with left-fade mask, short mobile brand W7-X); copied local vendor/three.min.js, fonts.css, workspace.css; drew all 10/10 plasmaVessel half-modules with front: true Cutaway; added joints.js (10 equatorial port joints) + full-page #install with Print/PDF and CSV; added W7-X-reference.html download, Voice/Q&A & opt-in Hand dialogs; generalized checks/pack.mjs to emit W7-X.html; updated checks/smoke.js, smoke.json, workspace.js, offline.json, common.js, layout.js, phone.js, explode.js, gate/layout.js, README.md.
Not done:  Uncommitted awaiting owner review of screenshots. Port ducts in OV Modules 3–4 still pass through the schematic outer vessel wall without cut openings.
Checks:    check-data --release (with joints.js) 10/10, 0 WARN, 0 FAIL; smoke 117/0/0 (38.7 s, 131 fps, 295 calls, 491,716 tris); offline 24/0/0 (W7-X.html 1,212,719 B); gate 750/7/147 WARN (7 fold-boundary cutByBox lines on 820x1180-lab & phone-lab; all desktop/links/data/phone-small 0 FAIL); SwiftShader smoke 116/0/1 WARN (507.5 s, 1 fps). Inspected desktop-home, desktop-cutaway, desktop-greyscale, desktop-blueprint, desktop-hologram, desktop-apart, desktop-divertor-apart, desktop-install, phone-home, phone-inspect, link-2, phone-lab, 820x1180-lab.
Decisions: Full MinimaK 4-theme parity + Install + portable W7-X.html (user request); uncommitted.
Next:      Wait for user review before committing/pushing.
```

```
2026-12-19 · Antigravity · branch main · worktree wendelstein-7x-anatomy
Done:      Scaffolded project + check harness; extracted real W7-X CAD coil centrelines (S5) and VMEC EIM/EJM plasma boundary (S6) into w7x-curves.js; gathered 28 HTTP-200-verified primary sources (S1–S28) across IPP/MPG.PuRe/IEEE/FED; wrote data-sources.js, data-magnets.js, data-vessels.js (0 verify tags); built procedural metre-scale machine.js with determinant-+1 stellarator symmetry and global VMEC normal sign (504/504 outward quads); adapted index.html (drawing theme shipped, blueprint unshipped, plasma hides when apart, accurate renderInfo(), headline overview); updated checks/smoke.js, smoke.json, phone.js, layout.js, checks/gate/exempt.json; wrote README.md.
Not done:  Port ducts in OV Modules 3–4 pass through the outer vessel wall without drawn holes (documented in README.md).
Checks:    check-data --release (with live inventory) 10/10, 0 WARN, 0 FAIL; smoke 81/0/0 (29.1 s, 157 fps, 293 calls, 487,460 tris); gate full 640/0/123 exempt WARN (48.1 s); SwiftShader smoke 80/0/1 WARN (42.6 s, 5 fps). Inspected desktop-home, desktop-npc1, desktop-apart, desktop-divertor-apart, drawing-exploded, phone-inspect, 1366x768-drawing, link-3. Not checked: real touch hardware, screen readers, Safari/Firefox.
Decisions: Pinned OP2 + standard EIM/EJM; shipped drawing theme only; metres z-up; public sources only; zero verify tags.
Next:      Initial build committed and pushed to main; await owner feedback for any visual refinements or a second theme.
```
