# Wendelstein 7-X Anatomy

Interactive, sourced, browser-based 3D study anatomy of **Wendelstein 7-X (W7-X)** at the Max Planck Institute for
Plasma Physics (IPP), Greifswald, Germany.

- **Pinned configuration:** Operational Phase 2 (**OP2**, actively water-cooled steady-state island divertor) and the
  **standard magnetic configuration (EIM/EJM)** — equal currents in all 50 non-planar coils and zero current in the
  20 planar coils.
- **Units & frame:** Metres (`m`), `z` up, vertical machine axis through `(0, 0, z)`, midplane `z = 0`.
- **Theme:** Ships all 4 MinimaK workbench themes: **Colour** (`lab`, default), **Greyscale** (`greyscale`), **Blueprint** (`blueprint` with drafting frame & title block), and **Hologram** (`dark`).
- **Status:** **Reference only** — not a simulation, fabrication drawing, or approved procedure.

No build step and no npm dependencies. Three.js (`vendor/three.min.js`) and fonts (`fonts.css`) are bundled locally. Pack a single portable offline HTML file (`W7-X.html`) with `node checks/pack.mjs`.

## Quick start

```powershell
# Serve locally (required for ES modules in browsers)
npx --yes http-server . -p 8080
# or:
python -m http.server 8080
```

Open `http://127.0.0.1:8080/`.

## Controls & keyboard shortcuts

| Key | Action | Notes |
| --- | --- | --- |
| Click | Select part | Highlights part, updates record & URL hash; camera stays still |
| Double-click / `I` | Inspect part | Ghosts rest, lifts part out, glides to frame it in free room |
| `E` | Explode / assemble | Separates layers along radial/vertical axes with Spread slider |
| `[` `]` | Decrease / increase spread | Works for Explode and Take apart (0.4× to 2.5×) |
| `T` | Take apart | Splits focused piece into real sub-parts (disabled on welded parts) |
| `,` `.` | Previous / next piece | Steps through multi-piece families (e.g. 10 coils, 10 port covers) |
| `G` | Toggle ghost | Shows or hides ghosted context while inspecting |
| `Backspace` | Back in inspect history | Returns to previous inspected part followed via a join link |
| `0` | Home view | Frames full assembly (or current inspected part) |
| `+` / `-` | Zoom in / out | Mouse wheel zooms toward cursor |
| Drag / Arrow keys | Orbit about `z` axis | Shift-drag / right-drag / Shift+Arrow pans |
| `H` | Outer vessel | Hide or restore the cryostat shell and thermal shield without moving the camera. The plasma vessel, coils and ports remain available. Copied links remember the choice. |
| `C` | Cutaway | Opens front half-modules (Module 1 A/B + Module 5 A `plasmaVessel`) to expose divertor & plasma |
| `P` | Plasma toggle | Shows/hides the VMEC plasma while Cutaway is active |
| `V` / `X` | Voice / Hand control | Opt-in Voice commands/Q&A (Web Speech + text input) and Hand tracking dialog |
| `S` / `L` / `Z` | Sheets while inspecting | Hide or show the kept sheets, tidy them back into the column, or zoom to a sub-part |
| `/` | Search parts list | Filters by name, description, and specification values |
| `Esc` | Step back one level | Install → step → apart → all pieces → leave inspect → clear selection; never closes kept sheets |

Hover previews a sub-part sheet; clicking keeps it. Kept sheets can be dragged, resized, folded and tidied; on a phone they sit in a
pull-up drawer. One leader line ties the active kept sheet to its sub-part once
the view is still. Deep links store state in the URL hash (`#part=...&piece=...&sheets=...&apart=1&step=2&view=...&theme=lab`).
The **Install** tab opens a full-page joint reference (`joints.js`) with summed kit lists, printable sheets (`Print or save PDF`),
and CSV download (`W7-X-install-reference.csv`), all labelled **Reference only** with **Awaiting owner data** gaps.
The **Lawson** tab plots W7-X shot 20171207.006 (OP1, 2017) with other machines and a D-T ignition line, from `S29`.
**Documentation ↓** exports a standalone HTML study reference (`W7-X-reference.html`).

## Files

| File | Role |
| --- | --- |
| `index.html` | MinimaK-parity 4-theme workbench: pre-paint theme restore, shaders (`FRAG_COLOR`, `FRAG_GREY`, `FRAG_HOLO`), `#draft` blueprint overlay, camera, actions, inspector, Install, Documentation export, Voice/Hand dialogs, `window.__app` test API |
| `workspace.css` / `fonts.css` | Shared MinimaK workbench stylesheet and bundled local font CSS (plus `vendor/three.min.js` and `vendor/LICENSE.txt`) |
| `w7x.css` | W7-X 4-theme styles, radio theme menu, `#isobar`, `#record`, `#install`, print pack, mobile brand swap (`W7-X`) |
| `w7x-curves.js` | Published W7-X CAD coil Fourier centrelines (`coils.w7x_v001`) and VMEC EIM/EJM plasma boundary modes (`m`, NFP = 5) |
| `data-sources.js` | Source ledger (`S1`–`S29`), `GROUPS`, `HEADLINE`, `GLOSSARY`, `NOT_DRAWN`, page text (`PAGE`) and the Lawson chart (`LAWSON`); initializes `window.MACHINE_DOCS` |
| `data-magnets.js` | Records, joins, orders, and sheets for `npc1`–`npc5`, `pcA`, `pcB`, `supportRing`, and `interCoil` |
| `data-vessels.js` | Records, joins, orders, and sheets for `outerVessel`, `plasmaVessel`, `ports`, `portCovers`, `divertor`, and `plasma` |
| `joints.js` | Full-page Install reference (`window.MACHINE_JOINTS`): 10 representative bolted equatorial port joints, kit quantities, `GAPS.BOLTED` |
| `machine.js` | Procedural 3D geometry builder in metres using exact determinant-`+1` stellarator symmetry (`diag(1, -1, -1)`); all 10/10 `plasmaVessel` half-modules drawn |
| `W7-X.html` | Portable offline single-file bundle generated by `node checks/pack.mjs` (~1.2 MB) |
| `checks/` | Headless Chrome driver (`check.mjs`), data validator (`check-data.mjs`), generalized packer (`pack.mjs`), suites (`smoke.json`, `smoke.js`, `workspace.js`, `offline.json`, `phone.js`, `explode.js`, `layout.js`) |
| `checks/gate/` | Full layout/contrast/provenance gate matrix (`matrix.mjs`, `common.js`, `contrast.js`, `layout.js`, `provenance.js`, `exempt.json`) |
| `AGENTS.md` / `CLAUDE.md` | Shared agent instructions, standing decisions, check commands, and handoff log |

## Data sourcing & evidence mix

Every value row carries an explicit evidence tag. **Zero `verify` tags** remain (`check-data.mjs --release` passes):

- **Published (`S1`–`S28`):** 325 rows
- **Assumed (drawing choices):** 61 rows
- **Awaiting owner data (`null`, shown as "Awaiting owner data"):** 36 rows
- **Derived (computed from tagged values):** 3 rows
- **To verify:** 0 rows

### Source ledger summary (`S1`–`S28` accessed 2026-12-19, `S29` accessed 2026-12-22)

- **IPP official pages & brochure:** `S1` (W7-X intro), `S2` (W7-X overview), `S3` (Technology), `S4` (W7-X brochure 2023), `S12` (254th port news 2013), `S19` (Diagnostics), `S22` (OP2 divertor news 2022), `S28` (Plasma boundary).
- **Published geometry datasets (MIT License):** `S5` (`simsopt` `W7-X.dat`, CAD coil set `coils.w7x_v001`, J. Geiger), `S6` (`simsopt` `input.W7-X_standard_configuration`, VMEC EIM/EJM boundary, M. Landreman / J. Geiger DB).
- **Peer-reviewed papers & reports (MPG.PuRe):** `S7` (Rummel et al. 2012, magnets), `S8` (Risse et al. 2009, coil casing), `S9` (Risse et al. 2018, OP1 coil ops), `S10` (Koppe et al. 2009, cryostat & CSR), `S11` (Wegener 2009, construction & 254 ports), `S13` (Boscary et al. 2021, divertor completion), `S14` (Boscary et al. 2019, divertor areas), `S15` (Fuellenbach et al. 2020, control coils), `S16` (Endler et al. 2021, standard config & CVPs), `S17` (Mendelevitch et al. 2013, baffles & shields), `S18` (Geiger et al. 2019, -2.52 T EIM field), `S20` (Rummel et al. 2012, trim coils), `S21` (IPP Sci. Rep. 2023–2025, OP2 heating & PSUs), `S23` (Rummel et al. 2020, cryoplant), `S24` (Ehrke et al. 2019, CVPs), `S25` (Peacock et al. 2011, SS wall panels), `S26` (Hein et al. c.2003, early PV / 299 ports), `S27` (Bosch et al. 2015, commissioning).
- **Lawson chart:** `S29` (Wurzel and Hsu 2025, Table II).

No encyclopaedia or AI-generated figures are cited.

## Known W7-X source conflicts documented honestly

| Quantity | Published values | Notes |
| --- | --- | --- |
| Magnetic field | `3 T` max (`S1`) vs `-2.52 T` on axis in EIM (`S18`) | Different configurations / definitions |
| Non-planar coil current | `17.6 kA` 4 K design/test (`S7`) vs `12.8–14.9 kA` OP1 (`S9`) | OP2 EIM operating current stays `awaiting` |
| Minor radius | `0.53 m` (`S1`) vs `0.52 m` mean (`S4`) vs `~0.55 m` (`S27`) | Definition/campaign variation |
| Machine height | `5 m` (`S4`, `S11`) vs `4.5 m` (`S27`; OV ID `4.4 m` in `S10`) | Scope difference (supports/ports) |
| Heating power | `14 MW` (`S1`) vs `20 MW` (`S4`) | System/upgrade scope difference |
| Cryostat ports | `254` installed (`S11`, `S12`, `S27`) vs `299` pre-2007 (`S26`) | 299 was the early design prior to 2007 reduction |
| Divertor target modules | `100` HHF TMs (`S13`) vs `120` total modules (`S22`) | 100 high-heat-flux + 20 lower-loaded modules |
| Cold mass | `425 t` (`S3`, `S11`) vs `395 t` (2006 design noted in `data-magnets.js`) | Early design vs built mass |

## Modelling simplifications

- **Cutaways for visibility:** Cryostat outer vessel draws Modules 3 & 4 (`108°–252°`) opposite the home camera. All 10/10 plasma vessel half-modules are drawn assembled; **Cutaway (`C`)** hides front half-modules (`front: true`: Module 1 A/B and Module 5 A `plasmaVessel`) to expose the island divertor and plasma.
- **Representative ports:** 10 equatorial access ports (`±8°` per module, cleared by `0.438 m` from non-planar coils) are drawn out of 254 total ports. In Modules 3 & 4, the representative port ducts pass through the schematic outer-vessel wall without cut wall openings.
- **Schematic structural envelopes:** Winding-pack outer cross-sections, coil casings (drawn as C-shells so the take-apart slide cleanly exposes the conductor; real casings are welded shut), central support ring (`R = 3.25–3.55 m`), inter-coil struts, and divertor shells are tagged `assumed` pending as-built CAD.
- **Plasma off when apart:** The VMEC plasma surface hides automatically whenever Explode or Take apart is active (except when inspecting `plasma` itself).

## Running the checks

Node 18+ and an installed Chrome, Chromium, or Edge; run one suite at a time:

```powershell
# 1. Data contract & release gate (0 verify tags, joints checked)
node checks/check-data.mjs data-sources.js data-magnets.js data-vessels.js joints.js --cite-file index.html --cite-file data-sources.js --release

# 2. Core smoke + workspace + 4-theme suite
node checks/check.mjs . checks/smoke.json out/smoke

# 3. Pack portable offline HTML and check via file://
node checks/pack.mjs
node checks/check.mjs . checks/offline.json out/offline

# 4. Full acceptance gate matrix (write BOM-free UTF-8 JSON on Windows PowerShell 5.1)
$json = node checks/gate/matrix.mjs --themes lab --states "home;cut:A.setMode('cut');select:A.select('npc1');inspect:A.inspect('portCovers');apart:A.setApart(true);step:A.setStep(2)" --links "#part=npc1;#part=portCovers&apart=1&step=2;#part=divertor&apart=1;#hide=outerVessel&theme=dark" --exempt checks/gate/exempt.json
[System.IO.File]::WriteAllText((Resolve-Path 'out').Path + '\gate.json', ($json -join "`n"), (New-Object System.Text.UTF8Encoding $false))
node checks/check.mjs . out/gate.json out/gate

# 5. The feature set shared by every machine in the hub
node checks/check.mjs . checks/parity.json out/parity

# 6. Software-rendering check (SwiftShader)
$env:CHECK_FLAGS='--use-angle=swiftshader'; node checks/check.mjs . checks/smoke.json out/swiftshader
```

### Current verified counts

- **`check-data.mjs --release` (with `joints.js`):** 11/11 sections passed, 0 warnings, 0 failures (`published 325, assumed 61, awaiting 36, derived 3, verify 0`).
- **GPU smoke** passed 139 checks with 0 failures and 0 warnings.
- **Shared feature set** passed 68 checks on desktop and phone sizes.
- **Portable viewer** passed 36 offline checks when loaded from disk.
- **Layout and contrast** passed 768 checks across 17 scenarios with 0 failures and 148 exemption notices.
- **SwiftShader** passed 129 checks on 2026-12-20 with one performance warning. It was not run again after the shared feature set was added.
- **Gate exemptions (`checks/gate/exempt.json`):** `button.term` (inline prose glossary links keep natural line height/width) and `.skip` (accessibility skip link parked off screen until focused).

### Not checked by headless Chrome

- Real touch hardware (pinch-zoom ergonomics, gloved taps).
- Screen readers (NVDA / VoiceOver / TalkBack).
- Safari and Firefox rendering.
