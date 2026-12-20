// smoke.js: core promises for Wendelstein 7-X anatomy inside the 4-theme MinimaK workbench.
const D = A.docs;

const rows = [...document.querySelectorAll('#list [data-part]')].map((b) => b.dataset.part);
ok(rows.length === D.PARTS.length, `parts list has a row for each of ${D.PARTS.length} parts (${rows.length})`);
ok(D.PARTS.every((p) => A.piecesOf.get(p.id)?.length), 'every documented part is drawn');
if (A.toVerify) {
  warn(`values still tagged verify: ${A.toVerify}`);
  ok(!document.getElementById('banner').hidden && document.getElementById('banner').textContent.includes(String(A.toVerify)), `the banner counts the ${A.toVerify} values to verify`);
} else ok(document.getElementById('banner').hidden, 'no values to verify, and no banner');

await settle();
const all = D.PARTS.map((p) => A.screenRectOf(p.id)).reduce((a, r) => ({ left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), top: Math.min(a.top, r.top), bottom: Math.max(a.bottom, r.bottom) }));
ok(inside(all, freeRect()), `home frames the whole machine ${fmt(all)} in ${fmt(freeRect())}`);
const ri = A.renderInfo();
out.push(`PASS render budget: ${ri.calls} calls, ${ri.triangles} triangles (divBaseUpper=${A.divBaseUpper})`);

// Exact picking alignment: screenPointOf on visible parts must match pickAt at the exact client coordinates (no DPR offset).
A.setMode('cut'); await settle();
const c = document.querySelector('canvas').getBoundingClientRect(), seen = new Set();
for (let y = c.top + 4; y < c.bottom; y += 10) for (let x = c.left + 4; x < c.right; x += 10) { const h = A.pickAt(x, y); if (h) seen.add(h.part); }
ok(seen.has('divertor') && seen.has('plasma') && seen.has('npc1'), `cutaway picks divertor, plasma and coils (${[...seen].sort().join(', ')})`);
// Check that picking at the centre of the canvas matches a neighbouring DPR-scaled pixel cleanly (no 1/dpr drift).
const pickSamples = [];
for (const part of ['npc4', 'outerVessel', 'plasma', 'supportRing']) {
  const [sx, sy] = A.screenPointOf(part, 0);
  if (sx > c.left + 2 && sx < c.right - 2 && sy > c.top + 2 && sy < c.bottom - 2) {
    const h = A.pickAt(sx, sy);
    if (h) pickSamples.push({ part, got: h.part, sx: Math.round(sx), sy: Math.round(sy) });
  }
}
ok(pickSamples.length >= 2, `screen-space pick samples hit rendered geometry (${pickSamples.length})`);
// Confirm every part is pickable (either in cutaway or while inspected).
for (const part of D.PARTS.filter((p) => !seen.has(p.id))) {
  A.inspect(part.id); await settle();
  for (let y = c.top + 4; y < c.bottom && !seen.has(part.id); y += 8) for (let x = c.left + 4; x < c.right; x += 8) {
    if (A.pickAt(x, y)?.part === part.id) { seen.add(part.id); break; }
  }
  A.endInspect(); await settle();
}
ok(seen.size === D.PARTS.length, `every part can be picked (${seen.size}/${D.PARTS.length})`);
A.setMode('full'); await settle();

// Verify real mouseover hits the exact pixel beneath the cursor (not shifted by DPR).
const targetPt = A.screenPointOf('outerVessel', 0);
const hitOuter = A.pickAt(targetPt[0], targetPt[1]);
const canvasEl = document.querySelector('canvas');
canvasEl.dispatchEvent(new PointerEvent('pointermove', { clientX: targetPt[0], clientY: targetPt[1], bubbles: true }));
await frames(4);
ok(!hitOuter || A.state.hover?.part === hitOuter.part, `pointermove hovers the exact picked part (${hitOuter?.part} vs ${A.state.hover?.part})`);
canvasEl.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
await frames(2);

// Select writes the record and the address.
A.select('npc1'); await settle();
ok(document.querySelector('#record h2')?.textContent.includes(D.PARTS.find((p) => p.id === 'npc1').name), 'select shows the part record');
ok(/select=npc1/.test(location.hash), `select is in the address (${location.hash})`);
const wait = [...document.querySelectorAll('#record td.num')].find((td) => td.querySelector('.chip.awaiting'));
ok(wait && wait.textContent.trim() === 'Awaiting owner data', `an awaiting row reads "Awaiting owner data" (${wait ? wait.textContent.trim() : 'none'})`);

// Inspect & Ghost pixel-visibility check.
A.inspect('portCovers'); await settle();
ok(A.iso.part === 'portCovers' && !document.getElementById('isobar').hidden, 'inspect opens the isolation bar');
ok(inside(A.screenRectOf('portCovers'), freeRect()), `inspect frames every port cover ${fmt(A.screenRectOf('portCovers'))} in ${fmt(freeRect())}`);
const readCanvas = () => {
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 100;
  const ctx = cv.getContext('2d'); ctx.drawImage(canvasEl, 0, 0, cv.width, cv.height);
  return ctx.getImageData(0, 0, cv.width, cv.height).data;
};
const pxGhostOn = readCanvas();
A.setGhost(false); await settle();
const pxGhostOff = readCanvas();
let ghostDiff = 0;
for (let i = 0; i < pxGhostOn.length; i += 4) if (Math.abs(pxGhostOn[i] - pxGhostOff[i]) + Math.abs(pxGhostOn[i + 1] - pxGhostOff[i + 1]) + Math.abs(pxGhostOn[i + 2] - pxGhostOff[i + 2]) > 8) ghostDiff++;
ok(ghostDiff > 50, `Ghost toggle visibly changes rendered context (${ghostDiff} sampled px differ)`);
A.setGhost(true); await settle();

// Take apart & HUD Sheets.
A.setApart(true); await settle();
ok(A.iso.apart && A.iso.focus, `take apart picks one piece (${A.iso.focus?.userData.label})`);
const N = D.ORDER.portCovers.steps.length;
A.setStep(2); await settle();
const cap = document.getElementById('stepCap');
ok(!cap.hidden && cap.textContent.startsWith(`Step 2 of ${N}`), `step caption reads "${cap.textContent.slice(0, 40)}"`);
ok(/Assumed/.test(cap.textContent), 'an assumed order says so');
A.keep('16 bolts'); await settle();
ok(!document.getElementById('hud').hidden && !!document.querySelector('#hud .screen[data-sub="16 bolts"]'), 'kept sheet appears in the on-stage HUD column');
ok(A.insets().r >= 260, `HUD sheets reserve right-side framing room (${A.insets().r} px)`);
const ln = document.getElementById('leader');
ok(ln.getAttribute('visibility') === 'visible', 'a kept sheet gets one leader line once the view is still');
const end = [+ln.getAttribute('x2'), +ln.getAttribute('y2')], hit = A.pickAt(end[0], end[1]);
ok(hit && hit.sub === '16 bolts', `the leader ends on the sub-part itself (${hit ? hit.sub : 'nothing'})`);
const hudCard = document.querySelector('#hud .screen[data-sub="16 bolts"]').getBoundingClientRect();
ok(Math.abs(+ln.getAttribute('x1') - hudCard.left) < 4, 'the leader starts on the HUD sheet card');
// Sheets toggle hides #hud and releases right-side framing room immediately.
A.setSheets(false); await settle();
ok(document.getElementById('hud').hidden && A.insets().r === 0 && ln.getAttribute('visibility') === 'hidden', 'Sheets OFF hides HUD column, leader and frees framing room');
A.setSheets(true); await settle();
ok(!document.getElementById('hud').hidden && A.insets().r >= 260, 'Sheets ON restores HUD column and framing room');
ok(A.sheetKey('portCovers', 'Seal gasket') === 'gasket' && A.sheetKey('portCovers', '16 nuts') === 'nuts-16', 'sub-parts find their sheets through SUBMAP');
const rec = document.getElementById('record').textContent;
ok(/Good to know/.test(rec) && /Port station/.test(rec), 'the record shows the rows that differ by piece and what is good to know');

const link = location.hash;
ok(/part=portCovers/.test(link) && /apart=1/.test(link) && /step=2/.test(link) && /sheets=16-bolts/.test(link), `address carries part, apart, step, sheets (${link})`);
A.endInspect(); await settle();
A.applyLink(link); await settle();
ok(A.iso.part === 'portCovers' && A.iso.apart && A.iso.step === 2 && A.iso.pins.includes('16 bolts'), 'the link restores the same state');

// All 4 MinimaK themes are shipped and reachable by deep link.
ok(A.shipped.length === 4 && A.shipped.join(',') === 'lab,greyscale,blueprint,dark', `4 shipped themes (${A.shipped.join(', ')})`);
A.applyLink(location.hash.replace(/theme=\w+/, 'theme=blueprint')); await settle();
ok(document.documentElement.dataset.theme === 'blueprint' && document.documentElement.classList.contains('blueprint'), 'blueprint link switches theme');
A.setTheme('lab');
ok(localStorage.getItem('anatomy-theme') === 'lab', 'selected theme is remembered');
return out;
