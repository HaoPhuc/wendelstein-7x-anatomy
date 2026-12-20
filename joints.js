// joints.js: The Install reference for Wendelstein 7-X (OP2, EIM/EJM).
// One entry per drawn removable equatorial port cover joint, keyed to machine.js pieces and data-vessels.js SUBDOCS.
// Every sheet is Reference only: not an approved maintenance or tightening procedure.
(function (root) {
  const RELEASE = {
    config: 'W7-X OP2 (EIM/EJM) as drawn in this model',
    rev: 'Reference R1',
    date: '2026-12-19',
    status: 'Reference only',
    statusNote: 'For identifying representative bolted equatorial port joints and checking a kit. Not an approved procedure: as-fitted hardware, tightening torque, seal cleanliness and leak acceptance await owner data.',
  };

  const GROUPS = [
    { id: 'm1', name: 'Module 1 ports', size: 'Equatorial ±8°' },
    { id: 'm2', name: 'Module 2 ports', size: 'Equatorial ±8°' },
    { id: 'm3', name: 'Module 3 ports', size: 'Equatorial ±8°' },
    { id: 'm4', name: 'Module 4 ports', size: 'Equatorial ±8°' },
    { id: 'm5', name: 'Module 5 ports', size: 'Equatorial ±8°' },
  ];

  const GAPS = {
    BOLTED: [
      ['As-fitted hardware', 'Thread, length, material grade and any washers actually fitted on the port flange.'],
      ['Tightening', 'Method, tool, torque value, stages, star pattern and tolerance, with their source.'],
      ['Seal and cleanliness', 'Exact metal gasket alloy/type, knife-edge or sealing-face inspection and cleaning steps.'],
      ['Leak acceptance', 'Test method, instrument, dwell time, measured quantity, unit and pass limit.'],
    ],
  };

  const item = (doc, qty, kind, from, rows) => ({ doc, qty, kind, from, rows });

  const JOINTS = [];
  for (let k = 0; k < 5; k++) {
    const a0 = k * 72;
    const mod = k + 1;
    for (const half of ['A', 'B']) {
      const deg = half === 'A' ? a0 + 8 : (a0 - 8 + 360) % 360;
      const portLabel = `Module ${mod}, half ${half} port at ${deg}°`;
      const coverLabel = `Module ${mod}, half ${half} cover at ${deg}°`;
      JOINTS.push({
        id: `port-m${mod}-${half.toLowerCase()}`,
        group: `m${mod}`,
        kind: 'BOLTED',
        size: 'Ø0.56 m schematic',
        name: `Module ${mod} half ${half} cover (${deg}°)`,
        side: `Module ${mod}, half ${half} (${deg}°)`,
        ends: [`${portLabel} welded flange`, `${coverLabel} viewport cover`],
        heads: 'the cover flange',
        show: ['portCovers', coverLabel],
        pieces: [['ports', portLabel], ['portCovers', coverLabel]],
        kit: [
          item('gasket', 1, 'single-use', ['portCovers', coverLabel, 'Seal gasket'], ['Thickness, as drawn', 'Reuse']),
          item('bolts-16', 16, 'fitted', ['portCovers', coverLabel, '16 bolts'], ['Count', 'Shank radius / AF', 'Length, derived', 'Thread & grade']),
          item('nuts-16', 16, 'fitted', ['portCovers', coverLabel, '16 nuts'], ['Count', 'Across flats / height', 'Bore radius']),
        ],
        note: 'Representative equatorial viewport joint drawn in this schematic. W7-X has 254 installed ports of varied shapes and instrumentation (S10, S11, S19).',
        tags: ['S10', 'S19', 'assumed'],
      });
    }
  }

  root.MACHINE_JOINTS = { RELEASE, GROUPS, GAPS, JOINTS };
})(typeof window !== 'undefined' ? window : globalThis);
