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

// Cutaway opens the front half-modules so plasma and divertor are pickable directly.
A.setMode('cut'); await settle();
const c = document.querySelector('canvas').getBoundingClientRect(), seen = new Set();
for (let y = c.top + 4; y < c.bottom; y += 10) for (let x = c.left + 4; x < c.right; x += 10) { const h = A.pickAt(x, y); if (h) seen.add(h.part); }
ok(seen.has('divertor') && seen.has('plasma') && seen.has('npc1'), `cutaway picks divertor, plasma and coils (${[...seen].sort().join(', ')})`);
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

// Select writes the record and the address.
A.select('npc1'); await settle();
ok(document.querySelector('#record h2')?.textContent.includes(D.PARTS.find((p) => p.id === 'npc1').name), 'select shows the part record');
ok(/select=npc1/.test(location.hash), `select is in the address (${location.hash})`);
const wait = [...document.querySelectorAll('#record td.num')].find((td) => td.querySelector('.chip.awaiting'));
ok(wait && wait.textContent.trim() === 'Awaiting owner data', `an awaiting row reads "Awaiting owner data" (${wait ? wait.textContent.trim() : 'none'})`);

// Inspect & Take apart.
A.inspect('portCovers'); await settle();
ok(A.iso.part === 'portCovers' && !document.getElementById('isobar').hidden, 'inspect opens the isolation bar');
ok(inside(A.screenRectOf('portCovers'), freeRect()), `inspect frames every port cover ${fmt(A.screenRectOf('portCovers'))} in ${fmt(freeRect())}`);

A.setApart(true); await settle();
ok(A.iso.apart && A.iso.focus, `take apart picks one piece (${A.iso.focus?.userData.label})`);
const N = D.ORDER.portCovers.steps.length;
A.setStep(2); await settle();
const cap = document.getElementById('stepCap');
ok(!cap.hidden && cap.textContent.startsWith(`Step 2 of ${N}`), `step caption reads "${cap.textContent.slice(0, 40)}"`);
ok(/Assumed/.test(cap.textContent), 'an assumed order says so');
A.keep('16 bolts'); await settle();
const ln = document.getElementById('leader');
ok(ln.getAttribute('visibility') === 'visible', 'a kept sheet gets one leader line once the view is still');
const end = [+ln.getAttribute('x2'), +ln.getAttribute('y2')], hit = A.pickAt(end[0], end[1]);
ok(hit && hit.sub === '16 bolts', `the leader ends on the sub-part itself (${hit ? hit.sub : 'nothing'})`);

const pr = document.getElementById('inspBody').getBoundingClientRect(), vis = { left: pr.left, right: pr.right, top: Math.max(pr.top, 0), bottom: Math.min(pr.bottom, innerHeight) };
const h2 = document.querySelector('#record h2').getBoundingClientRect(), sh = document.querySelector('.sheet header').getBoundingClientRect();
ok(inside(h2, vis, 1) && inside(sh, vis, 1) && sh.top >= h2.bottom, `the title ${fmt(h2)} and the sheet's header ${fmt(sh)} are in view, not under each other`);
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
