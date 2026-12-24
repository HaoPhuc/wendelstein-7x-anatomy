// workspace.js: verifies the MinimaK 4-theme workbench features for Wendelstein 7-X.
await settle();
const by = (id) => document.getElementById(id);
const click = (id) => by(id).click();
ok(document.documentElement.dataset.theme === 'lab' && !A.state.cut && !A.state.explode, 'workbench opens assembled in Colour (lab)');
ok(Object.keys(window.PART_ART?.dark || {}).length === A.docs.PARTS.length && !!document.querySelector('.ti .thumb'), 'every part has generated dark thumbnail art');
ok(Object.keys(window.PART_ART?.greyscale || {}).length === A.docs.PARTS.length && Object.keys(window.PART_ART?.blueprint || {}).length === A.docs.PARTS.length, 'every part has greyscale and blueprint thumbnails');

const iconEl = document.querySelector('link[rel="icon"]');
const iconHref = iconEl?.getAttribute('href') || '';
ok(iconHref.length > 10 && !iconHref.startsWith('data:,'), 'page ships a non-empty browser tab icon');
const tabIcon = new Image();
tabIcon.src = iconEl?.href || '';
await tabIcon.decode();
ok(tabIcon.naturalWidth > 0 && tabIcon.naturalHeight > 0, 'browser tab artwork decodes');

// All 4 themes via the radio menu
for (const theme of ['greyscale', 'blueprint', 'dark', 'lab']) {
  click('bLook');
  document.querySelector(`#looks button[data-look="${theme}"]`).click();
  await settle();
  ok(document.documentElement.dataset.theme === theme && A.linkOf().includes(`theme=${theme}`), `theme menu switches to ${theme}`);
  const visibleArt = (selector) => {
    const svg = document.querySelector(selector);
    return svg?.getBoundingClientRect().width > 0 && svg.getBBox().height > 0 && getComputedStyle(svg).visibility === 'visible';
  };
  ok(visibleArt('.brand .coil-mark') && visibleArt('#inspBody .winding'), `${theme} shows header and overview artwork`);
}

// Downloadable reference HTML
by('tsDocs').onclick();
const guide = await (await fetch(by('tsDocs').href)).text();
ok(guide.includes('Wendelstein 7-X') && guide.includes('Awaiting owner data') && !guide.includes('SPM1') && !guide.includes('WEST'), 'downloaded guide uses W7-X evidence and preserves gaps');

// Dialogs work offline
for (const id of ['bVoice', 'bHand']) {
  click(id); ok(by('dialog').open && by('contents').children.length, id + ' opens without hardware access'); click('closeDialog');
}
// Settings, help and sources open in the side panel, as on the other machines.
for (const [id, tab] of [['bSettings', 'help'], ['bHelp', 'help'], ['tSources', 'sources']]) {
  click(id); ok(by('inspPanel').dataset.tab === tab && by('inspBody').innerText.trim().length > 200, id + ' opens in the side panel');
}
click('tMachine');

// Search, filter, visibility toggle
click('bFind'); by('search').value = 'divertor'; by('search').dispatchEvent(new Event('input'));
ok(document.querySelector('[data-part=divertor]'), 'component search finds island divertor');
by('search').value = ''; by('search').dispatchEvent(new Event('input'));
by('compFilter').value = 'ports'; by('compFilter').dispatchEvent(new Event('change'));
ok(document.querySelectorAll('#list .tg').length === 1 && document.querySelector('[data-part=portCovers]'), 'group filter limits the tree');
by('compFilter').value = ''; by('compFilter').dispatchEvent(new Event('change'));
document.querySelector('[data-part=npc1] .eye').click(); await settle();
ok(A.linkOf().includes('hide=npc1') && !A.piecesOf.get('npc1').some((p) => p.children.some((m) => m.visible)), 'visibility toggle hides npc1 and updates link');
document.querySelector('[data-part=npc1] .eye').click();

// Views dock & panel fold
click('bViews'); document.querySelector('button[data-view=front]').click(); await settle();
ok(A.goal.el === 0 && A.goal.az === -90, 'camera dock sets front view');
click('bHome'); click('bPanels'); await settle();
ok(!by('openInsp').hidden, 'inspector can be folded and reopened');
click('openInsp');

// Full-page Install reference
click('tsInstall'); await settle();
ok(!by('install').hidden && document.querySelector('.app').classList.contains('installing'), 'Install opens full-page view');
ok(by('instDoc').textContent.includes('Awaiting owner data') && by('instStatus').textContent.includes('Reference only'), 'Install marks Reference only and awaiting owner gaps');
click('instBack'); await settle();
ok(by('install').hidden, 'Back to Study closes Install view');

// Run guide & Sheets toggle
click('tRun'); by('inspBody').querySelectorAll('button.primary')[3].click(); await settle();
ok(A.iso.part === 'portCovers' && A.iso.apart && A.iso.step === 2, 'Run guide opens port cover step 2');
click('bSheets'); A.keep('16 bolts'); await settle();
ok(!by('hud').hidden && document.querySelector('#hud .sheet[data-sub="16 bolts"]')?.offsetWidth > 0, 'keeping a sheet restores HUD sheets visibility');
A.endInspect(); await settle();
return out;
