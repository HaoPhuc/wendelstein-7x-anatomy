// data-magnets.js: Superconducting coils (50 non-planar, 20 planar) and coil support structure for Wendelstein 7-X.
// Appends to window.MACHINE_DOCS created by data-sources.js.
(function (root) {
  const D = root.MACHINE_DOCS;

  const npcSpecs = (typeNum, rMean, zSpan) => [
    ['Count', '10 (2 per field period)', ['S5', 'S7']],
    ['Type', `Non-planar, type ${typeNum} of 5`, 'S7'],
    ['Superconductor', 'NbTi CICC, 243 strands, AlMgSi0.5 16×16 mm jacket', 'S7'],
    ['Turns', '108 (6 double layers)', ['S5', 'S7', 'S8']],
    ['Design nominal current', '17.6 kA at 4 K (Saclay test current)', 'S7'],
    ['OP1 operating current (2.5 T)', '12.8 kA limiter; 12.2–14.9 kA configs', 'S9'],
    ['OP2 EIM operating current', null, 'awaiting'],
    ['Winding pack outer section', null, 'awaiting'],
    ['Winding pack section, as drawn', '0.14 × 0.14 m (fits 0.28 m inter-coil gap)', 'assumed'],
    ['Casing material', 'Cast stainless steel EN 1.3960 (2 half-shells)', 'S8'],
    ['Mass per coil', '≈ 5.5 t', 'S7'],
    ['Mean radius (filament)', `${rMean} m`, 'S5'],
    ['Vertical height (filament)', `${zSpan} m (overall coil ≈ 3.5 m)`, ['S5', 'S7']],
  ];

  const halfPieceRows = (mod, half, phiRange, sideNote) => [
    ['Module / half-module', `Module ${mod}, half ${half}`, 'S5'],
    ['Toroidal span', phiRange, 'S5'],
    ['Symmetry placement', sideNote, 'S5'],
  ];

  const npcPieces = (typeNum) => {
    const out = {};
    for (let k = 0; k < 5; k++) {
      const a0 = k * 72;
      const a1 = a0 + 36;
      const b0 = (a0 - 36 + 360) % 360;
      out[`Module ${k + 1}, half A (${a0}°–${a1}°)`] = halfPieceRows(k + 1, 'A', `${a0}°–${a1}°`, `Base half-module rotated +${a0}° about z`);
      out[`Module ${k + 1}, half B (${b0}°–${a0}°)`] = halfPieceRows(k + 1, 'B', `${b0}°–${a0}°`, `180° flip about horizontal axis (det +1), then +${a0}° about z`);
    }
    return out;
  };

  const PARTS = [
    {
      id: 'npc1', name: 'Non-planar coils, type 1', group: 'magnets', basis: 'spec', count: 10,
      sources: ['S2', 'S5', 'S7', 'S8', 'S9'],
      what: 'The innermost pair of twisted non-planar coils flanking the bean-shaped symmetry plane (φ = 0° mod 72°). Together with types 2–5, these NbTi coils form the optimized 3D magnetic cage of Wendelstein 7-X.',
      specs: npcSpecs(1, '5.843', '2.975'),
      piecesHead: 'Module and half-module',
      pieces: npcPieces(1),
      know: 'Because W7-X uses stellarator symmetry, half B is placed by a 180° rotation about a horizontal axis (determinant +1), never a mirror reflection—preserving coil handedness.',
      connects: ['supportRing', 'interCoil'],
    },
    {
      id: 'npc2', name: 'Non-planar coils, type 2', group: 'magnets', basis: 'spec', count: 10,
      sources: ['S5', 'S7', 'S8', 'S9'],
      what: 'The second non-planar coil type stepping from the bean plane toward the triangular plane. Its 3D filament centreline comes directly from the IPP CAD coil set.',
      specs: npcSpecs(2, '5.784', '2.907'),
      piecesHead: 'Module and half-module',
      pieces: npcPieces(2),
      know: 'All 50 non-planar coils operate near 4 K cooled by supercritical liquid helium.',
      connects: ['supportRing', 'interCoil'],
    },
    {
      id: 'npc3', name: 'Non-planar coils, type 3', group: 'magnets', basis: 'spec', count: 10,
      sources: ['S5', 'S7', 'S8', 'S9'],
      what: 'The middle non-planar coil type in each half-module, bridging the transition between the bean-shaped and triangular plasma cross-sections.',
      specs: npcSpecs(3, '5.665', '2.715'),
      piecesHead: 'Module and half-module',
      pieces: npcPieces(3),
      know: 'Minimum centreline clearance from the VMEC standard-configuration plasma boundary to npc3 is 0.391 m (derived from S5 and S6).',
      connects: ['supportRing', 'interCoil'],
    },
    {
      id: 'npc4', name: 'Non-planar coils, type 4', group: 'magnets', basis: 'spec', count: 10,
      sources: ['S5', 'S7', 'S8', 'S9'],
      what: 'The fourth non-planar coil type, closer to the triangular cross-section where the plasma tilts away from the midplane.',
      specs: npcSpecs(4, '5.500', '2.316'),
      piecesHead: 'Module and half-module',
      pieces: npcPieces(4),
      connects: ['supportRing', 'interCoil'],
    },
    {
      id: 'npc5', name: 'Non-planar coils, type 5', group: 'magnets', basis: 'spec', count: 10,
      sources: ['S5', 'S7', 'S8', 'S9'],
      what: 'The non-planar coil type flanking the triangular symmetry plane (φ = 36° mod 72°). It has the smallest vertical filament span of the five types.',
      specs: npcSpecs(5, '5.296', '1.971'),
      piecesHead: 'Module and half-module',
      pieces: npcPieces(5),
      connects: ['supportRing', 'interCoil'],
    },
    {
      id: 'pcA', name: 'Planar coils, type A', group: 'magnets', basis: 'spec', count: 10,
      sources: ['S5', 'S7', 'S9', 'S16'],
      what: 'Tilted planar superconducting coils surrounding the non-planar coils near the bean side of each half-module. They adjust the rotational transform, shear, and mirror ratio, and carry zero current in the standard (EIM/EJM) configuration.',
      specs: [
        ['Count', '10 (2 per field period)', ['S5', 'S7']],
        ['Current (standard config, EIM)', '0 A', ['S5', 'S16']],
        ['Design nominal current', '16 kA at 4 K', 'S7'],
        ['Turns', '36 (3 double layers)', 'S7'],
        ['Size / mass', '≈ 4 m dia. (up to 4.5 m), ≈ 3 t', 'S7'],
        ['Winding pack outer section', null, 'awaiting'],
        ['Winding pack section, as drawn', '0.12 × 0.14 m', 'assumed'],
        ['Mean radius (filament)', '5.790 m', 'S5'],
        ['Vertical height (filament)', '3.455 m', 'S5'],
      ],
      know: 'In the OP1.1 limiter configuration the planar coils carried 5 kA (S9); in the standard EIM/EJM configuration pinned here they carry 0 A (S5, S16).',
      connects: ['supportRing'],
    },
    {
      id: 'pcB', name: 'Planar coils, type B', group: 'magnets', basis: 'spec', count: 10,
      sources: ['S5', 'S7', 'S9', 'S16'],
      what: 'The second pair of tilted planar superconducting coils per field period, located near the triangular side. In the standard (EIM/EJM) configuration they carry zero current.',
      specs: [
        ['Count', '10 (2 per field period)', ['S5', 'S7']],
        ['Current (standard config, EIM)', '0 A', ['S5', 'S16']],
        ['Design nominal current', '16 kA at 4 K', 'S7'],
        ['Turns', '36 (3 double layers)', 'S7'],
        ['Size / mass', '≈ 4 m dia. (up to 4.5 m), ≈ 3 t', 'S7'],
        ['Winding pack outer section', null, 'awaiting'],
        ['Winding pack section, as drawn', '0.12 × 0.14 m', 'assumed'],
        ['Mean radius (filament)', '5.414 m', 'S5'],
        ['Vertical height (filament)', '2.976 m', 'S5'],
      ],
      connects: ['supportRing'],
    },
    {
      id: 'supportRing', name: 'Central support ring', group: 'structure', basis: 'assumed', count: 5,
      sources: ['S3', 'S10'],
      what: 'The pentagonal central steel backbone inside the cryostat that holds all 70 superconducting coils against massive electromagnetic centring forces at ≈ 4 K.',
      specs: [
        ['Count', '5 module segments (10 half-modules)', 'S10'],
        ['Overall envelope', '≈ 10 m dia. × 2.5 m high', 'S10'],
        ['Material', 'Welded EN 1.3960 cast steel & EN 1.4429', 'S10'],
        ['Total cold mass (with coils)', '425 t (395 t in 2006 design)', ['S3', 'S11']],
        ['Standalone ring mass', null, 'awaiting'],
        ['Drawn envelope', 'R = 3.25–3.55 m, height 2.0 m (cleared inside coils)', 'assumed'],
      ],
      know: 'Each coil bolts to the central support ring via two bolted central-ring connections (total 140 mounts across 70 coils; 10 cryo legs carry the cold mass down to the machine base, S10).',
      connects: ['npc1', 'npc2', 'npc3', 'npc4', 'npc5', 'pcA', 'pcB', 'outerVessel'],
    },
    {
      id: 'interCoil', name: 'Inter-coil supports', group: 'structure', basis: 'assumed', count: 10,
      sources: ['S10'],
      what: 'Lateral and narrow support elements bridging neighbouring non-planar coils to resist out-of-plane Lorentz forces while keeping coil alignment within tight tolerances.',
      specs: [
        ['Count (drawn sets)', '10 half-module sets', 'assumed'],
        ['Published element counts', '60 LSE, 245 NSE, 80 PSE, 20 CE', 'S10'],
        ['Cold gap (NSE sliding pads)', '2 mm (Al-bronze + MoS₂ pads)', 'assumed'],
        ['Bolt tightening torque', null, 'awaiting'],
      ],
      know: 'Each set is drawn as fixed structural struts bridging adjacent non-planar coils inside its half-module; they stay intact when inspected.',
      connects: ['npc1', 'npc2', 'npc3', 'npc4', 'npc5'],
    },
  ];

  const npcOrder = (n) => ({
    tag: 'assumed',
    steps: [
      { subs: ['Coil casing'], say: `Slide the cast-steel casing off non-planar coil type ${n} winding pack` },
    ],
  });
  const pcOrder = (t) => ({
    tag: 'assumed',
    steps: [
      { subs: ['Coil casing'], say: `Slide the outer casing off planar coil type ${t} winding pack` },
    ],
  });

  const JOINS = [
    ['npc1', 'supportRing', 'Each non-planar coil bolts radially to the central support ring inside the cryostat.', ['S10']],
    ['npc2', 'supportRing', 'Each non-planar coil bolts radially to the central support ring inside the cryostat.', ['S10']],
    ['npc3', 'supportRing', 'Each non-planar coil bolts radially to the central support ring inside the cryostat.', ['S10']],
    ['npc4', 'supportRing', 'Each non-planar coil bolts radially to the central support ring inside the cryostat.', ['S10']],
    ['npc5', 'supportRing', 'Each non-planar coil bolts radially to the central support ring inside the cryostat.', ['S10']],
    ['pcA', 'supportRing', 'Planar coils attach to the central support structure through planar support elements (80 PSE across the set).', ['S10']],
    ['pcB', 'supportRing', 'Planar coils attach to the central support structure through planar support elements (80 PSE across the set).', ['S10']],
    ['npc1', 'interCoil', 'Adjacent non-planar coils brace against each other through lateral and narrow support elements.', ['S10']],
    ['npc2', 'interCoil', 'Adjacent non-planar coils brace against each other through lateral and narrow support elements.', ['S10']],
    ['npc3', 'interCoil', 'Adjacent non-planar coils brace against each other through lateral and narrow support elements.', ['S10']],
    ['npc4', 'interCoil', 'Adjacent non-planar coils brace against each other through lateral and narrow support elements.', ['S10']],
    ['npc5', 'interCoil', 'Adjacent non-planar coils brace against each other through lateral and narrow support elements.', ['S10']],
  ];

  const ORDER = {
    npc1: npcOrder(1), npc2: npcOrder(2), npc3: npcOrder(3), npc4: npcOrder(4), npc5: npcOrder(5),
    pcA: pcOrder('A'), pcB: pcOrder('B'),
    supportRing: {
      tag: 'assumed',
      steps: [
        { subs: ['Coil mount brackets'], say: 'Detach the radial coil mount brackets from the central support ring segment' },
      ],
    },
  };

  const SUBMAP = {
    '*|Winding pack': 'winding-pack',
    '*|Coil casing': 'coil-casing',
    'supportRing|Support ring segment': 'csr-segment',
    'supportRing|Coil mount brackets': 'csr-brackets',
    'interCoil|Lateral support struts': 'inter-coil-struts',
  };

  const SUBDOCS = {
    'winding-pack': {
      title: 'NbTi winding pack',
      material: 'NbTi strands in AlMgSi0.5 jacket (CICC)',
      rows: [
        ['Conductor section', '16 × 16 mm, 243 strands, 37% void', 'S7'],
        ['NPC / PC turns', '108 / 36', 'S7'],
        ['Outer pack section, published', null, 'awaiting'],
        ['Drawn section (NPC / PC)', '0.14 × 0.14 m / 0.12 × 0.14 m', 'assumed'],
      ],
      note: 'Operated near 4 K with supercritical helium; exact winding-pack orientation is not published and is drawn with a rotation-minimising frame.',
      sources: ['S7', 'S8'],
    },
    'coil-casing': {
      title: 'Coil casing',
      material: 'Cast stainless steel EN 1.3960 (2 welded half-shells)',
      rows: [
        ['Construction', 'Two welded cast half-shells', 'S8'],
        ['Wall thickness, as drawn', '0.03 m', 'assumed'],
        ['Weld acceptance spec', null, 'awaiting'],
      ],
      note: 'Real coil casings are welded shut around the winding pack; the take-apart slide is an illustrative separation to expose the conductor.',
      sources: ['S8'],
    },
    'csr-segment': {
      title: 'Central support ring segment',
      material: 'Welded EN 1.3960 & EN 1.4429 steel',
      rows: [
        ['Ring envelope (published)', '≈ 10 m dia. × 2.5 m high', 'S10'],
        ['Standalone segment mass', null, 'awaiting'],
      ],
      sources: ['S10'],
    },
    'csr-brackets': {
      title: 'Coil mount brackets',
      material: 'Stainless steel (exact grade per joint not published)',
      rows: [
        ['Drawn brackets per module', '14 (schematic radial gussets)', 'assumed'],
        ['Fastener preload', null, 'awaiting'],
      ],
      note: 'Represents the mechanical interface transferring coil loads into the central support ring.',
    },
    'inter-coil-struts': {
      title: 'Lateral support struts',
      material: 'Cast stainless steel (sliding pads Al-bronze + MoS₂ reported)',
      rows: [
        ['Published counts (whole machine)', '60 LSE, 245 NSE, 80 PSE, 20 CE', 'S10'],
        ['Exact strut coordinates', null, 'awaiting'],
      ],
      note: 'Fixed structural representation bridging adjacent non-planar coils inside each half-module.',
      sources: ['S10'],
    },
  };

  D.PARTS.push(...PARTS);
  D.JOINS.push(...JOINS);
  Object.assign(D.ORDER, ORDER);
  Object.assign(D.SUBMAP, SUBMAP);
  Object.assign(D.SUBDOCS, SUBDOCS);
})(typeof window !== 'undefined' ? window : globalThis);
