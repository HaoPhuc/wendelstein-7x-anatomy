// data-vessels.js: Cryostat outer vessel, plasma vessel, representative ports & covers, island divertor, and plasma.
// Appends to window.MACHINE_DOCS created by data-sources.js.
(function (root) {
  const D = root.MACHINE_DOCS;

  const portLabels = [];
  for (let k = 0; k < 5; k++) {
    const a0 = k * 72;
    portLabels.push({ mod: k + 1, half: 'A', deg: a0 + 8 });
    portLabels.push({ mod: k + 1, half: 'B', deg: (a0 - 8 + 360) % 360 });
  }
  const coverPieces = Object.fromEntries(
    portLabels.map(({ mod, half, deg }) => [
      `Module ${mod}, half ${half} cover at ${deg}°`,
      [
        ['Port station', `Module ${mod}, half ${half} (${deg}°)`, 'assumed'],
        ['Assigned diagnostic / heating', null, 'awaiting'],
      ],
    ])
  );

  const divertorPieces = {};
  for (let k = 0; k < 5; k++) {
    const a0 = k * 72;
    divertorPieces[`Module ${k + 1}, upper unit (${a0}°–${a0 + 36}°)`] = [
      ['Field period', `Module ${k + 1} (half A)`, 'S13'],
      ['Target modules per unit', '10 HHF modules', 'S13'],
    ];
    divertorPieces[`Module ${k + 1}, lower unit (${(a0 - 36 + 360) % 360}°–${a0}°)`] = [
      ['Field period', `Module ${k + 1} (half B)`, 'S13'],
      ['Target modules per unit', '10 HHF modules', 'S13'],
    ];
  }

  const PARTS = [
    {
      id: 'outerVessel', name: 'Cryostat outer vessel', group: 'cryostat', basis: 'assumed', count: 5,
      countNote: 'All 5 cryostat modules enclose W7-X; Modules 3 and 4 are drawn here as a cutaway so the coils, plasma vessel and divertor stay visible and pickable at home.',
      sources: ['S3', 'S4', 'S10', 'S11', 'S27'],
      what: 'The warm stainless-steel outer shell of the evacuated cryostat, enclosing all 70 superconducting coils, the central support ring, and thermal insulation at ≤ 10⁻⁶ mbar.',
      specs: [
        ['Modules (full machine)', '5 (upper & lower shells, 15 supports)', 'S10'],
        ['Overall diameter', '≈ 16 m', ['S3', 'S10', 'S11']],
        ['Machine height (conflict)', '5 m (S4, S11) vs 4.5 m (S27); OV ID 4.4 m', ['S4', 'S10', 'S11', 'S27']],
        ['Material & wall thickness', 'Stainless steel EN 1.4429, 25 mm', 'S10'],
        ['Cryostat vacuum pressure', '≤ 10⁻⁶ mbar', 'S10'],
        ['Domes on outer vessel', '524 domes (not drawn individually)', 'S10'],
        ['Drawn cutaway envelope', 'R = 2.75–7.55 m, z = ±2.15 m (Modules 3 & 4)', 'assumed'],
      ],
      know: 'Ten cryo legs pass through the lower outer vessel to carry the 425 t cold mass to the machine foundation independently of the plasma vessel.',
      connects: ['supportRing', 'ports'],
    },
    {
      id: 'plasmaVessel', name: 'Plasma vessel', group: 'cryostat', basis: 'assumed', count: 10,
      sources: ['S10', 'S26'],
      what: 'The non-axisymmetric inner vacuum vessel that closely follows the twisting bean-to-triangle plasma boundary, separating ultra-high vacuum plasma operation from the cryogenic magnet space.',
      specs: [
        ['Modularity', '5 modules / 10 half-modules / 20 sectors', ['S10', 'S26']],
        ['Material & wall thickness', 'Stainless steel EN 1.4429, 17 mm', ['S10', 'S26']],
        ['Cross-section shape', 'Bean (≈ 2.5×1.3 m) to triangle (≈ 1.5×2.1 m)', 'S26'],
        ['Drawn offset from plasma', '0.19 m normal offset (schematic)', 'assumed'],
        ['As-built CAD offset map', null, 'awaiting'],
      ],
      know: 'All 10 half-modules are drawn assembled. Switch on Cutaway (C) to open the front half-modules and see the island divertor and plasma inside. The plasma vessel is supported independently from the superconducting magnet system so warm-to-cold differential expansion is absorbed by port bellows.',
      connects: ['ports', 'divertor'],
    },
    {
      id: 'ports', name: 'Cryostat ports', group: 'ports', basis: 'assumed', count: 254,
      countNote: 'W7-X has 254 installed ports (reduced from 299 in 2007); 10 representative equatorial access ports (two per module at ±8°) are drawn to show the duct, bellows and welded flange.',
      sources: ['S10', 'S11', 'S12', 'S19', 'S26', 'S27'],
      what: 'Vacuum ducts bridging the plasma vessel to the cryostat outer vessel, with flexible multilayer bellows absorbing differential thermal movement. Welded permanently into both vessels.',
      specs: [
        ['Total installed ports', '254 (299 in pre-2007 design S26)', ['S11', 'S12', 'S26', 'S27']],
        ['Diagnostic port allocation', '153 of 254 ports', 'S19'],
        ['Shape / size range', 'Round, oval, rect. (100 mm to 1170×570 mm)', 'S10'],
        ['Non-diagnostic port breakdown', null, 'awaiting'],
        ['Drawn duct position', '±8° equatorial (0.438 m coil clearance)', 'derived'],
        ['Drawn duct radius / wall', 'rOut = 0.19 m, wall = 0.015 m', 'assumed'],
      ],
      know: 'Because each port duct, bellows and inner flange is welded in place, Take apart is disabled on this part.',
      connects: ['plasmaVessel', 'outerVessel', 'portCovers'],
    },
    {
      id: 'portCovers', name: 'Port cover flanges', group: 'ports', basis: 'assumed', count: 10,
      countNote: 'Covers fitted to the 10 drawn representative equatorial access ports; real cover geometries and instrumentation vary across all 254 ports.',
      sources: ['S10', 'S19'],
      what: 'Removable bolted viewport cover assemblies closing the representative equatorial access ports. Each includes a flange with 16 bolt holes, clear viewport glass, metal seal gasket, 16 bolts, and 16 bored hex nuts.',
      specs: [
        ['Drawn covers', '10 (one per drawn port)', 'assumed'],
        ['Bolts per flange, as drawn', '16 (r = 0.0115 m, length derived)', 'assumed'],
        ['Bolt length, derived', '0.104 m (2×0.032 + 0.005 + 0.020 + 0.015 m)', 'derived'],
        ['Seal gasket thickness, as drawn', '5 mm', 'assumed'],
        ['Tightening torque & leak spec', null, 'awaiting'],
      ],
      piecesHead: 'Port station',
      pieces: coverPieces,
      know: 'A metal vacuum gasket crushes once between the mating flanges and is never reused after opening a joint.',
      connects: ['ports'],
    },
    {
      id: 'divertor', name: 'Island divertor units', group: 'invessel', basis: 'assumed', count: 10,
      sources: ['S13', 'S14', 'S15', 'S22', 'S28'],
      what: 'Ten discrete actively water-cooled high-heat-flux (HHF) island divertor units installed for OP2 steady-state operation, positioned above and below the helical magnetic axis to intercept edge magnetic islands.',
      specs: [
        ['Units', '10 (upper & lower per field period)', ['S13', 'S28']],
        ['HHF target modules (conflict)', '100 HHF TMs (S13) vs 120 total (S22)', ['S13', 'S22']],
        ['Target elements', '890 water-cooled TEs (10 m/s flow)', 'S13'],
        ['Target armour & heat sink', 'CFC NB31 tiles on CuCrZr heat sink', ['S13', 'S14']],
        ['Steady-state heat flux rating', 'Up to 10 MW/m²', ['S13', 'S28']],
        ['Target surface area', '19.6 m² HHF + 6 m² low-load = 25.6 m²', ['S13', 'S14']],
        ['In-vessel control coils', '10 Cu double-pancake coils behind baffles', 'S15'],
        ['Exact CAD tile coordinates', null, 'awaiting'],
      ],
      piecesHead: 'Field period position',
      pieces: divertorPieces,
      know: 'Behind each divertor unit sits a water-cooled copper control coil (8 turns, 2.5 kA DC nominal) used to shift edge islands and sweep strike points.',
      connects: ['plasmaVessel'],
    },
    {
      id: 'plasma', name: 'Plasma (standard config)', group: 'invessel', basis: 'spec', count: 1,
      sources: ['S1', 'S4', 'S6', 'S16', 'S18', 'S27'],
      what: 'The last closed flux surface of the Wendelstein 7-X standard magnetic configuration (EIM/EJM, β = 0, zero net current), evaluated directly from VMEC Fourier coefficients (NFP = 5).',
      specs: [
        ['Major radius', '5.5 m', ['S1', 'S4']],
        ['Minor radius (conflict)', '0.53 m (S1), 0.52 m mean (S4), ~0.55 m (S27)', ['S1', 'S4', 'S27']],
        ['Plasma volume', '30 m³', ['S1', 'S4']],
        ['Magnetic field', '3 T max (S1); 2.52 T on axis in EIM (S18)', ['S1', 'S18']],
        ['Radial envelope (VMEC)', 'R = 4.631–6.208 m', 'S6'],
        ['Vertical envelope (VMEC)', 'z = −0.876 to +0.928 m', 'S6'],
        ['Coil current ratio (EIM)', 'Equal NPC current; 0 A planar coils', 'S16'],
      ],
      know: 'The violet and pale pink glow along the VMEC boundary is illustrative. The plasma display switches off automatically whenever Explode or Take apart is active, because energy is off while the machine is open.',
      connects: [],
    },
  ];

  const JOINS = [
    ['supportRing', 'outerVessel', 'Ten cryo legs carry the 425 t central support ring and coils down through the lower outer vessel to the foundation.', ['S3', 'S10']],
    ['plasmaVessel', 'ports', 'Each port duct is welded into an opening in the plasma vessel wall.', ['S10']],
    ['outerVessel', 'ports', 'Each port duct passes through the outer vessel via a flexible multilayer bellows and weld collar.', ['S10', 'S11']],
    ['ports', 'portCovers', 'Each removable cover flange bolts onto the outer port flange across a deformable metal seal gasket.', ['assumed']],
    ['plasmaVessel', 'divertor', 'The 10 island divertor units mount onto internal support frames bolted to the plasma vessel wall.', ['S13']],
  ];

  const ORDER = {
    outerVessel: {
      tag: 'assumed',
      steps: [
        { subs: ['Thermal shield'], say: 'Withdraw the internal cryo-shield panel from the outer vessel module' },
      ],
    },
    portCovers: {
      tag: 'assumed',
      steps: [
        { subs: ['16 nuts'], say: 'Unthread the 16 bored hex nuts from the back of the port flange' },
        { subs: ['16 bolts'], say: 'Draw out the 16 bolts in a star pattern' },
        { subs: ['Cover flange', 'Window glass'], say: 'Lift off the cover flange with its viewport glass' },
        { subs: ['Seal gasket'], say: 'Remove the seal gasket; metal vacuum gaskets are not reused' },
      ],
    },
    divertor: {
      tag: 'assumed',
      steps: [
        { subs: ['Target plates'], say: 'Remove the CFC-armoured CuCrZr high-heat-flux target plates' },
        { subs: ['Baffle plates'], say: 'Detach the graphite baffle plates shielding the pumping gap' },
        { subs: ['Support frame'], say: 'Withdraw the support frame and water-distribution manifolds' },
        { subs: ['Control coil'], say: 'Expose the in-vessel copper control coil behind the baffles' },
      ],
    },
  };

  const SUBMAP = {
    'outerVessel|Outer shell': 'ov-shell',
    'outerVessel|Thermal shield': 'thermal-shield',
    'plasmaVessel|Vessel half-module': 'pv-shell',
    'ports|Port duct': 'port-duct',
    'ports|Expansion bellows': 'port-bellows',
    'ports|Port flange': 'port-flange',
    'portCovers|16 bolts': 'bolts-16',
    'portCovers|16 nuts': 'nuts-16',
    'portCovers|Cover flange': 'cover-flange',
    'portCovers|Window glass': 'window-glass',
    '*|Seal gasket': 'gasket',
    'divertor|Target plates': 'divertor-targets',
    'divertor|Baffle plates': 'divertor-baffles',
    'divertor|Support frame': 'divertor-frame',
    'divertor|Control coil': 'control-coil',
    'plasma|Last closed flux surface': 'plasma-lcfs',
  };

  const SUBDOCS = {
    'ov-shell': {
      title: 'Cryostat outer shell',
      material: 'Stainless steel EN 1.4429',
      rows: [['Wall thickness', '25 mm', 'S10'], ['Overall machine dia.', '≈ 16 m', 'S10']],
      sources: ['S10'],
    },
    'thermal-shield': {
      title: 'Thermal shield & MLI',
      material: 'Helium-cooled GFC/Cu-mesh shield + Kapton MLI',
      rows: [['Operating temperature', '40–70 K (reported inside OV)', 'assumed'], ['Drawn inset', '0.14 m inside outer shell', 'assumed']],
    },
    'pv-shell': {
      title: 'Plasma vessel half-module',
      material: 'Stainless steel EN 1.4429 (Co ≤ 500 ppm, μr < 1.01)',
      rows: [['Wall thickness', '17 mm', 'S10'], ['As-built weld map', null, 'awaiting']],
      sources: ['S10', 'S26'],
    },
    'port-duct': {
      title: 'Port duct',
      material: 'Stainless steel (EN 1.4429)',
      rows: [['Drawn outer radius', '0.19 m', 'assumed'], ['Drawn wall thickness', '0.015 m', 'assumed']],
    },
    'port-bellows': {
      title: 'Expansion bellows',
      material: 'Stainless steel multilayer bellows',
      rows: [['Interspace pressure', '≤ 100 mbar (reported)', 'assumed'], ['Drawn convolutions', '5 rings', 'assumed']],
      sources: ['S11'],
    },
    'port-flange': {
      title: 'Port flange (welded)',
      material: 'Stainless steel',
      rows: [['Outer radius, as drawn', '0.28 m', 'assumed'], ['Thickness, as drawn', '0.032 m', 'assumed'], ['Bolt holes', '16 × Ø26 mm', 'assumed']],
      note: 'Welded permanently to the port duct; does not come off during take apart.',
    },
    'bolts-16': {
      title: '16 flange bolts',
      material: 'Not published: awaiting owner data',
      rows: [
        ['Count', '16 per drawn cover', 'assumed'],
        ['Shank radius / AF', '11.5 mm / 36 mm', 'assumed'],
        ['Length, derived', '104 mm (2 flanges + gasket + nut + 15 mm)', 'derived'],
        ['Thread & grade', null, 'awaiting'],
      ],
      note: 'Drawn long enough to pass both flanges, gasket, and bored hex nut with thread projection.',
    },
    'nuts-16': {
      title: '16 bored hex nuts',
      material: 'Not published: awaiting owner data',
      rows: [
        ['Count', '16 per drawn cover', 'assumed'],
        ['Across flats / height', '36 mm / 20 mm', 'assumed'],
        ['Bore radius', '12.5 mm (bored to fit bolt shank)', 'assumed'],
      ],
    },
    'cover-flange': {
      title: 'Cover flange',
      material: 'Stainless steel',
      rows: [['Outer radius / thickness', '0.28 m / 0.032 m', 'assumed'], ['Bolt circle', '16 holes at r = 0.245 m', 'assumed']],
    },
    'window-glass': {
      title: 'Viewport glass',
      material: 'Optical vacuum glass (grade not published)',
      rows: [['Clear radius, as drawn', '0.165 m', 'assumed'], ['Thickness, as drawn', '0.020 m', 'assumed']],
      note: 'Glass stays clear because there is no plasma glowing inside an open joint.',
    },
    gasket: {
      title: 'Seal gasket',
      material: 'Soft metal (Cu/Ag; exact type per port awaiting owner data)',
      rows: [['Thickness, as drawn', '5 mm', 'assumed'], ['Reuse', 'Single-use (never reused)', 'assumed']],
    },
    'divertor-targets': {
      title: 'HHF target plates',
      material: 'CFC NB31 tiles on CuCrZr heat sink',
      rows: [
        ['Steady-state rating', 'Up to 10 MW/m²', 'S13'],
        ['HHF area', '19.6 m² (+6 m² low-load = 25.6 m²)', 'S14'],
        ['Water velocity', '10 m/s', 'S13'],
      ],
      sources: ['S13', 'S14'],
    },
    'divertor-baffles': {
      title: 'Graphite baffle plates',
      material: 'Graphite on CuCrZr/SS cooled structure',
      rows: [['Total baffles (machine)', '170 plates (33 m²)', 'S17']],
      sources: ['S17'],
    },
    'divertor-frame': {
      title: 'Support frame & manifolds',
      material: 'Stainless steel (exact alloy per bracket not published)',
      rows: [['Cooling circuits (machine)', '657 circuits (OP2 press)', 'S22']],
      sources: ['S22'],
    },
    'control-coil': {
      title: 'In-vessel control coil',
      material: 'Hollow copper conductor (16×16 mm, water-cooled)',
      rows: [
        ['Count (machine)', '10 coils (behind divertor baffles)', 'S15'],
        ['Turns', '8 (double pancake)', 'S15'],
        ['Current', '2.5 kA DC nominal (3.5 kA 10 s OP2.2)', ['S15', 'S21']],
      ],
      sources: ['S15', 'S21'],
    },
    'plasma-lcfs': {
      title: 'Last closed flux surface',
      material: 'Hydrogen/helium fusion plasma (standard EIM/EJM)',
      rows: [['Equilibrium', 'VMEC fixed-boundary, β = 0, I_p = 0', 'S6'], ['On-axis field (EIM)', '-2.52 T', 'S18']],
      sources: ['S6', 'S18'],
    },
  };

  D.PARTS.push(...PARTS);
  D.JOINS.push(...JOINS);
  Object.assign(D.ORDER, ORDER);
  Object.assign(D.SUBMAP, SUBMAP);
  Object.assign(D.SUBDOCS, SUBDOCS);
})(typeof window !== 'undefined' ? window : globalThis);
