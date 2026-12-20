// phone.js: below 660 px the workbench stacks the inspector below the 3D view with a Diagram return button.
await settle();
const vh = innerHeight, p = document.getElementById('inspPanel'), cv = document.getElementById('canvas').getBoundingClientRect();
ok(A.phone(), 'phone breakpoint is active');
ok(A.iso.part === 'npc1', 'a link opens straight into inspect');
const r = A.screenRectOf('npc1');
ok(inside(r, freeRect()), `the inspected part is framed in the free view ${fmt(r)} vs ${fmt(freeRect())}`);
ok(p.getBoundingClientRect().top >= cv.bottom - 2, 'inspector sits cleanly below the 3D view on phone');
ok(document.querySelector('#record h2') && document.querySelector('#toDiagram').offsetParent != null, 'record and Diagram return button exist on phone');
return out;
