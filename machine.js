// machine.js: Procedural 3D geometry for Wendelstein 7-X (OP2, standard EIM/EJM configuration).
// Units: metres (m), z up, machine vertical axis through (0, 0, z), midplane z = 0.
// Coil centrelines and plasma boundary come from window.W7X_CURVES (S5, S6).
// Symmetry: one half-module (0°–36°) is built and placed by exact stellarator symmetry:
//   half A = rotZ(k * 72°),  half B = rotZ(k * 72°) * FLIP,  FLIP = diag(1, -1, -1) (det = +1, NEVER a mirror).
// Classic script setting window.MachineGeometry = { build, dims: D }.
(function (root) {
  const FLANGE_T = 0.032; // assumed
  const GASKET_T = 0.005; // assumed
  const NUT_H = 0.020;    // assumed
  const D = {
    nfp: 5, // S5, S6
    npc: { wpW: 0.14, wpH: 0.14, caseWall: 0.03, samples: 128 },     // assumed (fits 0.28 m min inter-coil gap)
    pc: { wpW: 0.12, wpH: 0.14, caseWall: 0.025, samples: 128 },     // assumed
    csr: { rIn: 3.25, rOut: 3.55, halfH: 1.0, bracketR: 0.06 },      // assumed (strictly inside coils R >= 3.753 m)
    interCoil: { r: 0.042 },                                         // assumed strut radius
    pv: { gap: 0.19, wall: 0.017, nTheta: 28, nPhi: 18 },            // wall 17 mm S10; gap assumed (clears coils)
    plasma: { nTheta: 40, nPhi: 180 },                               // S6 VMEC surface resolution
    ov: { rIn: 2.75, rOut: 7.55, halfH: 2.15, wall: 0.025, shieldInset: 0.14, shieldWall: 0.025 }, // wall 25 mm S10
    port: { phiDeg: 8, rOut: 0.19, wall: 0.015, faceR: 7.68, bellowsStart: 7.16, bellowsEnd: 7.40, bellowsRings: 5 }, // phi 8° derived (0.438 m coil clearance); dims assumed
    flange: { r: 0.28, t: FLANGE_T, holes: 16, holeR: 0.013, boltR: 0.245 }, // assumed
    gasket: { t: GASKET_T },                                         // assumed
    glass: { r: 0.165, t: 0.020 },                                   // assumed
    nut: { af: 0.036, h: NUT_H, bore: 0.0125 },                      // assumed (bored > bolt.r)
    bolt: { r: 0.0115, af: 0.036, head: 0.016, len: 2 * FLANGE_T + GASKET_T + NUT_H + 0.015 }, // len derived (0.104 m)
    divertor: { targetOffset: 0.04, targetT: 0.03, baffleOffset: 0.08, baffleT: 0.022, frameOffset: 0.115, frameT: 0.026, coilOffset: 0.148, coilR: 0.018 }, // assumed
  };

  function build(THREE, paint) {
    const CURVES = root.W7X_CURVES;
    if (!CURVES) throw new Error('w7x-curves.js must load before machine.js');

    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const DEG = Math.PI / 180;
    const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
    const FLIP = new THREE.Matrix4().makeScale(1, -1, -1); // 180° rotation about X: det = +1
    const rotZ = (deg) => new THREE.Matrix4().makeRotationZ(deg * DEG);
    const basis = (x, y, z, o) => new THREE.Matrix4().makeBasis(x, y, z).setPosition(o);
    const at = (g, m) => g.applyMatrix4(m);

    const rootGroup = new THREE.Group();
    const pieces = [];

    // Drop collinear / degenerate triangles so raycasting never throws and provenance reports 0.
    function dropFlat(g) {
      if (!g.index) {
        const count = g.attributes.position.count;
        const idx = new Uint32Array(count);
        for (let i = 0; i < count; i++) idx[i] = i;
        g.setIndex(new THREE.BufferAttribute(idx, 1));
      }
      const p = g.attributes.position.array;
      const src = g.index.array;
      const kept = [];
      for (let t = 0; t < src.length; t += 3) {
        const a = src[t], b = src[t + 1], c = src[t + 2];
        const ux = p[3 * b] - p[3 * a], uy = p[3 * b + 1] - p[3 * a + 1], uz = p[3 * b + 2] - p[3 * a + 2];
        const vx = p[3 * c] - p[3 * a], vy = p[3 * c + 1] - p[3 * a + 1], vz = p[3 * c + 2] - p[3 * a + 2];
        const d00 = vx * vx + vy * vy + vz * vz, d11 = ux * ux + uy * uy + uz * uz, d01 = vx * ux + vy * uy + vz * uz;
        if (d00 * d11 - d01 * d01 > d00 * d11 * 1e-9) kept.push(a, b, c);
      }
      g.setIndex(kept);
      g.computeBoundingBox();
      g.computeBoundingSphere();
      return g;
    }

    function merge(list) {
      const pos = [], nor = [], idx = [];
      for (const g of list) {
        const p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3;
        for (let i = 0; i < p.count; i++) {
          pos.push(p.getX(i), p.getY(i), p.getZ(i));
          nor.push(n.getX(i), n.getY(i), n.getZ(i));
        }
        if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i));
        else for (let i = 0; i < p.count; i++) idx.push(base + i);
        g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      out.setIndex(idx);
      return dropFlat(out);
    }

    function flip(g) {
      const n = g.attributes.normal;
      for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
      if (g.index) {
        const ix = g.index;
        for (let i = 0; i < ix.count; i += 3) {
          const a = ix.getX(i + 1);
          ix.setX(i + 1, ix.getX(i + 2));
          ix.setX(i + 2, a);
        }
      }
      return g;
    }

    // Build an oriented closed cylinder segment between two 3D points.
    function strutBetween(a, b, r, seg = 12) {
      const dir = b.clone().sub(a);
      const len = dir.length();
      if (len < 1e-4) return null;
      const g = new THREE.CylinderGeometry(r, r, len, seg);
      g.deleteAttribute('uv');
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const q = new THREE.Quaternion().setFromUnitVectors(Y, dir.clone().normalize());
      g.applyMatrix4(new THREE.Matrix4().compose(mid, q, V(1, 1, 1)));
      return dropFlat(g);
    }

    function ring(rIn, rOut, depth, holes = [], seg = 48) {
      const s = new THREE.Shape();
      s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
      const bore = new THREE.Path();
      bore.absarc(0, 0, rIn, 0, Math.PI * 2, true);
      s.holes.push(bore);
      for (const h of holes) {
        const p = new THREE.Path();
        p.absarc(h.x, h.y, h.r, 0, Math.PI * 2, true);
        s.holes.push(p);
      }
      const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg });
      g.deleteAttribute('uv');
      return dropFlat(g);
    }

    function hexNut(af, h, boreR) {
      const R = af / Math.sqrt(3), s = new THREE.Shape();
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        k ? s.lineTo(R * Math.cos(a), R * Math.sin(a)) : s.moveTo(R, 0);
      }
      const bore = new THREE.Path();
      bore.absarc(0, 0, boreR, 0, Math.PI * 2, true);
      s.holes.push(bore);
      const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 12 });
      g.deleteAttribute('uv');
      return dropFlat(g);
    }

    function boltGeom(b) {
      const head = new THREE.CylinderGeometry(b.af / Math.sqrt(3), b.af / Math.sqrt(3), b.head, 6).translate(0, b.head / 2, 0);
      const shank = new THREE.CylinderGeometry(b.r, b.r, b.len, 10).translate(0, -b.len / 2, 0);
      head.deleteAttribute('uv');
      shank.deleteAttribute('uv');
      return merge([head, shank]);
    }

    // ---------- Fourier evaluation helpers ----------
    function evalCoil(coeffs, nSamples) {
      const pts = [];
      for (let i = 0; i < nSamples; i++) {
        const ang0 = (2 * Math.PI * i) / nSamples;
        let x = coeffs[0][1], y = coeffs[0][3], z = coeffs[0][5];
        for (let m = 1; m < coeffs.length; m++) {
          const a = m * ang0, s = Math.sin(a), c = Math.cos(a), k = coeffs[m];
          x += k[0] * s + k[1] * c;
          y += k[2] * s + k[3] * c;
          z += k[4] * s + k[5] * c;
        }
        pts.push(V(x, y, z));
      }
      return pts;
    }

    // Rotation-minimising frames (double reflection) with leftover twist smoothed around the closed loop.
    function rmf(pts) {
      const n = pts.length, T = [], N = [], B = [];
      for (let i = 0; i < n; i++) T.push(pts[(i + 1) % n].clone().sub(pts[(i - 1 + n) % n]).normalize());
      const c0 = pts.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / n);
      N.push(c0.clone().sub(pts[0]).projectOnPlane(T[0]).normalize());
      for (let i = 1; i <= n; i++) {
        const j = i % n;
        const v1 = pts[j].clone().sub(pts[i - 1]), c1 = v1.dot(v1);
        const rL = N[i - 1].clone().sub(v1.clone().multiplyScalar((2 / c1) * v1.dot(N[i - 1])));
        const tL = T[i - 1].clone().sub(v1.clone().multiplyScalar((2 / c1) * v1.dot(T[i - 1])));
        const v2 = T[j].clone().sub(tL), c2 = v2.dot(v2);
        N[i] = c2 < 1e-12 ? rL : rL.sub(v2.multiplyScalar((2 / c2) * v2.dot(rL))).normalize();
      }
      const end = N[n], miss = Math.atan2(end.clone().cross(N[0]).dot(T[0]), end.dot(N[0]));
      for (let i = 0; i < n; i++) {
        N[i].applyAxisAngle(T[i], (miss * i) / n).normalize();
        B[i] = T[i].clone().cross(N[i]).normalize();
      }
      return { T, N, B, centroid: c0 };
    }

    // Sweep a closed 2D polygon profile [u, v] (in N, B plane, wound CCW when viewed along +T) along a closed loop.
    function sweepProfile(pts, frames, profile) {
      const n = pts.length, m = profile.length;
      const { N, B } = frames;
      const pos = [], nor = [], idx = [];
      for (let s = 0; s < m; s++) {
        const [u0, v0] = profile[s];
        const [u1, v1] = profile[(s + 1) % m];
        const du = u1 - u0, dv = v1 - v0;
        // Outward normal in (N, B) plane for a CCW polygon is (dv, -du)
        const nLen = Math.hypot(dv, du) || 1;
        const nu = dv / nLen, nv = -du / nLen;
        const base = pos.length / 3;
        for (let i = 0; i <= n; i++) {
          const k = i % n;
          const nn = N[k].clone().multiplyScalar(nu).addScaledVector(B[k], nv).normalize();
          const p0 = pts[k].clone().addScaledVector(N[k], u0).addScaledVector(B[k], v0);
          const p1 = pts[k].clone().addScaledVector(N[k], u1).addScaledVector(B[k], v1);
          pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
          nor.push(nn.x, nn.y, nn.z, nn.x, nn.y, nn.z);
        }
        for (let i = 0; i < n; i++) {
          const q = [base + 2 * i, base + 2 * i + 1, base + 2 * i + 2, base + 2 * i + 3];
          const pA = V(pos[3 * q[0]], pos[3 * q[0] + 1], pos[3 * q[0] + 2]);
          const pB = V(pos[3 * q[1]], pos[3 * q[1] + 1], pos[3 * q[1] + 2]);
          const pC = V(pos[3 * q[2]], pos[3 * q[2] + 1], pos[3 * q[2] + 2]);
          const fn = V(nor[3 * q[0]], nor[3 * q[0] + 1], nor[3 * q[0] + 2]);
          const out = pB.sub(pA).cross(pC.sub(pA)).dot(fn) > 0;
          idx.push(...(out ? [q[0], q[1], q[2], q[2], q[1], q[3]] : [q[0], q[2], q[1], q[2], q[3], q[1]]));
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setIndex(idx);
      return dropFlat(g);
    }

    function rectProfile(w, h) {
      const hw = w / 2, hh = h / 2;
      return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
    }

    // Closed C-channel profile wrapping the outer (u < 0), top (+v), and bottom (-v) faces of the winding pack.
    // Because N points toward the coil centroid, -N is radially outward from the winding pack!
    function cShellProfile(wpW, wpH, wall) {
      const hw = wpW / 2 + 0.004;
      const hh = wpH / 2 + 0.004;
      const oW = hw + wall;
      const oH = hh + wall;
      return [
        [hw * 0.5, -hh],
        [-hw, -hh],
        [-hw, hh],
        [hw * 0.5, hh],
        [hw * 0.5, oH],
        [-oW, oH],
        [-oW, -oH],
        [hw * 0.5, -oH],
      ];
    }

    // Evaluate VMEC plasma surface and outward unit normal at (theta, phi).
    // Use one consistent global sign verified at outboard midplane (theta=0, phi=0) so concave bean sections never flip.
    const modes = CURVES.plasmaModes;
    const NFP = CURVES.nfp;
    const evalVmecRaw = (theta, phi) => {
      let R = 0, Z = 0, dRt = 0, dZt = 0, dRp = 0, dZp = 0;
      for (let i = 0; i < modes.length; i++) {
        const [n, m, rbc, zbs] = modes[i];
        const a = m * theta - n * NFP * phi;
        const c = Math.cos(a), s = Math.sin(a);
        R += rbc * c;
        Z += zbs * s;
        dRt -= rbc * m * s;
        dZt += zbs * m * c;
        dRp += rbc * n * NFP * s;
        dZp -= zbs * n * NFP * c;
      }
      const cp = Math.cos(phi), sp = Math.sin(phi);
      const pos = V(R * cp, R * sp, Z);
      const pt = V(dRt * cp, dRt * sp, dZt);
      const pp = V(dRp * cp - R * sp, dRp * sp + R * cp, dZp);
      const norm = new THREE.Vector3().crossVectors(pt, pp).normalize();
      return { pos, norm, R, Z };
    };
    const VMEC_SIGN = evalVmecRaw(0, 0).norm.x >= 0 ? 1 : -1;
    function evalVmec(theta, phi) {
      const e = evalVmecRaw(theta, phi);
      if (VMEC_SIGN < 0) e.norm.negate();
      return e;
    }

    // Build a closed lofted toroidal shell segment spanning phi0..phi1 and theta0..theta1.
    function buildVmecShell(phi0, phi1, nPhi, th0, th1, nTh, closedPhi, closedTh, offIn, offOut) {
      const makeSheet = (offset, flipWinding) => {
        const pos = [], idx = [];
        const rows = closedPhi ? nPhi : nPhi + 1;
        const cols = closedTh ? nTh : nTh + 1;
        for (let ip = 0; ip < rows; ip++) {
          const phi = phi0 + (ip / nPhi) * (phi1 - phi0);
          for (let it = 0; it < cols; it++) {
            const th = th0 + (it / nTh) * (th1 - th0);
            const { pos: p, norm: n } = evalVmec(th, phi);
            const q = p.clone().addScaledVector(n, offset);
            pos.push(q.x, q.y, q.z);
          }
        }
        const atIdx = (ip, it) => (ip % rows) * cols + (it % cols);
        for (let ip = 0; ip < nPhi; ip++) {
          for (let it = 0; it < nTh; it++) {
            const a = atIdx(ip, it);
            const b = atIdx(ip + 1, it);
            const c = atIdx(ip + 1, it + 1);
            const d = atIdx(ip, it + 1);
            // Compute winding direction once from cross product against desired outward normal
            if (ip === 0 && it === 0) {
              const pA = V(pos[3 * a], pos[3 * a + 1], pos[3 * a + 2]);
              const pB = V(pos[3 * b], pos[3 * b + 1], pos[3 * b + 2]);
              const pC = V(pos[3 * c], pos[3 * c + 1], pos[3 * c + 2]);
              const { norm } = evalVmec(th0, phi0);
              const wantPos = !flipWinding;
              const gotPos = pB.sub(pA).cross(pC.sub(pA)).dot(norm) > 0;
              makeSheet._swap = gotPos !== wantPos;
            }
            if (!makeSheet._swap) idx.push(a, b, c, a, c, d);
            else idx.push(a, c, b, a, d, c);
          }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
      };

      const parts = [makeSheet(offOut, false)];
      if (offIn != null) {
        parts.push(makeSheet(offIn, true));
        // Close end caps at phi0, phi1 (if not closedPhi) and th0, th1 (if not closedTh)
        const addCapStrip = (getPair, count, closeLoop, invert) => {
          const pos = [], idx = [];
          for (let i = 0; i < count; i++) {
            const [pIn, pOut] = getPair(i);
            pos.push(pIn.x, pIn.y, pIn.z, pOut.x, pOut.y, pOut.z);
          }
          const segs = closeLoop ? count : count - 1;
          for (let i = 0; i < segs; i++) {
            const a = 2 * i, b = 2 * i + 1;
            const c = 2 * ((i + 1) % count) + 1, d = 2 * ((i + 1) % count);
            if (!invert) idx.push(a, b, c, a, c, d);
            else idx.push(a, c, b, a, d, c);
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setIndex(idx);
          g.computeVertexNormals();
          return g;
        };
        const orientCap = (g, desiredDir) => {
          const n = g.attributes.normal;
          const avg = V(0, 0, 0);
          for (let i = 0; i < n.count; i++) avg.add(V(n.getX(i), n.getY(i), n.getZ(i)));
          if (avg.dot(desiredDir) < 0) flip(g);
          return g;
        };
        if (!closedPhi) {
          const pairPhi = (phi) => (i) => {
            const th = th0 + (i / nTh) * (th1 - th0);
            const { pos, norm } = evalVmec(th, phi);
            return [pos.clone().addScaledVector(norm, offIn), pos.clone().addScaledVector(norm, offOut)];
          };
          const dir0 = V(Math.sin(phi0), -Math.cos(phi0), 0);
          const dir1 = V(-Math.sin(phi1), Math.cos(phi1), 0);
          parts.push(orientCap(addCapStrip(pairPhi(phi0), closedTh ? nTh : nTh + 1, closedTh, false), dir0));
          parts.push(orientCap(addCapStrip(pairPhi(phi1), closedTh ? nTh : nTh + 1, closedTh, true), dir1));
        }
        if (!closedTh) {
          const pairTh = (th) => (i) => {
            const phi = phi0 + (i / nPhi) * (phi1 - phi0);
            const { pos, norm } = evalVmec(th, phi);
            return [pos.clone().addScaledVector(norm, offIn), pos.clone().addScaledVector(norm, offOut)];
          };
          const midPhi = (phi0 + phi1) * 0.5;
          const pA = evalVmec(th0, midPhi).pos, pB = evalVmec(th0 + 0.05, midPhi).pos;
          const pC = evalVmec(th1, midPhi).pos, pD = evalVmec(th1 - 0.05, midPhi).pos;
          parts.push(orientCap(addCapStrip(pairTh(th0), nPhi + 1, false, false), pA.sub(pB).normalize()));
          parts.push(orientCap(addCapStrip(pairTh(th1), nPhi + 1, false, false), pC.sub(pD).normalize()));
        }
      }
      return merge(parts);
    }

    // Build a rectangular toroidal shell module (cryostat outer vessel / thermal shield).
    function buildRectTorusSector(rIn, rOut, halfH, wall, phi0, phi1, segs = 28) {
      const prof = [
        [rIn, -halfH], [rOut, -halfH], [rOut, halfH], [rIn, halfH],
      ];
      const innerProf = [
        [rIn + wall, -halfH + wall], [rOut - wall, -halfH + wall],
        [rOut - wall, halfH - wall], [rIn + wall, halfH - wall],
      ];
      const list = [];
      const addWall = (p0, p1, outward) => {
        const pos = [], idx = [];
        for (let i = 0; i <= segs; i++) {
          const phi = phi0 + (i / segs) * (phi1 - phi0);
          const cp = Math.cos(phi), sp = Math.sin(phi);
          pos.push(p0[0] * cp, p0[0] * sp, p0[1], p1[0] * cp, p1[0] * sp, p1[1]);
        }
        for (let i = 0; i < segs; i++) {
          const a = 2 * i, b = 2 * i + 1, c = 2 * (i + 1) + 1, d = 2 * (i + 1);
          if (outward) idx.push(a, b, c, a, c, d);
          else idx.push(a, c, b, a, d, c);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        // Verify normal direction on the first quad against radial/vertical expectation
        const mPhi = (phi0 + phi1) * 0.5;
        const n0 = g.attributes.normal;
        const avg = V(0, 0, 0);
        for (let i = 0; i < n0.count; i++) avg.add(V(n0.getX(i), n0.getY(i), n0.getZ(i)));
        const midR = (p0[0] + p1[0]) * 0.5, midZ = (p0[1] + p1[1]) * 0.5;
        const dr = p1[0] - p0[0], dz = p1[1] - p0[1];
        const expectOut = V(dz * Math.cos(mPhi), dz * Math.sin(mPhi), -dr).normalize();
        const ref = outward ? expectOut : expectOut.negate();
        if (avg.dot(ref) < 0) flip(g);
        return g;
      };
      for (let s = 0; s < 4; s++) {
        list.push(addWall(prof[s], prof[(s + 1) % 4], true));
        list.push(addWall(innerProf[s], innerProf[(s + 1) % 4], false));
      }
      // End caps at phi0 and phi1
      const addCap = (phi, faceNegPhi) => {
        const s = new THREE.Shape();
        s.moveTo(prof[0][0], prof[0][1]);
        for (let i = 1; i < 4; i++) s.lineTo(prof[i][0], prof[i][1]);
        s.closePath();
        const hole = new THREE.Path();
        hole.moveTo(innerProf[0][0], innerProf[0][1]);
        for (let i = 3; i >= 1; i--) hole.lineTo(innerProf[i][0], innerProf[i][1]);
        hole.closePath();
        s.holes.push(hole);
        const g = new THREE.ShapeGeometry(s);
        g.deleteAttribute('uv');
        // Shape sits in local XY: x -> radial, y -> z, normal -> +Z. Rotate to (radial, z, toroidal).
        const r = V(Math.cos(phi), Math.sin(phi), 0);
        const t = V(-Math.sin(phi), Math.cos(phi), 0);
        const n = faceNegPhi ? t.clone().negate() : t.clone();
        const m = faceNegPhi ? basis(r, Z, n, V(0, 0, 0)) : basis(r, Z.clone().negate(), n, V(0, 0, 0));
        // Double-check normal sign after transform
        g.applyMatrix4(m);
        const gn = g.attributes.normal;
        if (V(gn.getX(0), gn.getY(0), gn.getZ(0)).dot(n) < 0) flip(g);
        return g;
      };
      list.push(addCap(phi0, true));
      list.push(addCap(phi1, false));
      return merge(list);
    }

    // ---------- Piece / sub-part builders ----------
    function piece(part, parent, o = {}) {
      const g = new THREE.Group();
      Object.assign(g.userData, { part, label: o.label || null, front: !!o.front, apart: o.apart || V(0, 0, 0), detach: o.detach || V(0, 0, 0) });
      parent.add(g);
      pieces.push(g);
      return g;
    }
    function tag(pc, m, o) {
      m.userData.sub = o.sub;
      m.userData.ex = (o.ex || V(0, 0, 0)).clone();
      pc.add(m);
      return m;
    }
    const add = (pc, geometry, tone, o) => tag(pc, paint(geometry, tone, { part: pc.userData.part }), o);
    const addInst = (pc, geometry, tone, matrices, o) => tag(pc, paint.instanced(geometry, tone, matrices, { part: pc.userData.part }), o);

    // ---------- Precompute base half-module coil geometries & connection points ----------
    const coilData = CURVES.coils.map((c) => {
      const isPlanar = c.kind === 'planar';
      const spec = isPlanar ? D.pc : D.npc;
      const pts = evalCoil(c.coeffs, spec.samples);
      const frames = rmf(pts);
      const wpGeom = sweepProfile(pts, frames, rectProfile(spec.wpW, spec.wpH));
      const caseGeom = sweepProfile(pts, frames, cShellProfile(spec.wpW, spec.wpH, spec.caseWall));
      // Radial outward vector from machine axis through coil centroid (for casing slide & explode).
      const cen = frames.centroid.clone();
      const rad = V(cen.x, cen.y, 0).normalize();
      // Inboard attachment point (minimum radial distance point on coil) for CSR mount bracket.
      let innerPt = pts[0];
      let minR = Math.hypot(pts[0].x, pts[0].y);
      for (const p of pts) {
        const r = Math.hypot(p.x, p.y);
        if (r < minR) { minR = r; innerPt = p; }
      }
      return { id: c.id, isPlanar, pts, frames, wpGeom, caseGeom, rad, cen, innerPt };
    });

    // Inter-coil support struts bridging adjacent non-planar coils (npc1-2, 2-3, 3-4, 4-5) in the base half-module.
    const interCoilGeoms = [];
    for (let i = 0; i < 4; i++) {
      const ptsA = coilData[i].pts;
      const ptsB = coilData[i + 1].pts;
      // Pick one upper (+z) and one lower (-z) closest pair on the outboard side
      for (const zSign of [1, -1]) {
        let bestD = Infinity, bestA = null, bestB = null;
        for (const a of ptsA) {
          if (a.z * zSign < 0.25) continue;
          for (const b of ptsB) {
            if (b.z * zSign < 0.25) continue;
            const d = a.distanceTo(b);
            if (d < bestD) { bestD = d; bestA = a; bestB = b; }
          }
        }
        if (bestA && bestB) {
          const s = strutBetween(bestA, bestB, D.interCoil.r, 12);
          if (s) interCoilGeoms.push(s);
        }
      }
    }
    const interCoilMerged = merge(interCoilGeoms);

    // Central support ring segment (one 72° module centered on φ = 0°: spans -36°..+36°)
    const csrShell = buildRectTorusSector(D.csr.rIn, D.csr.rOut, D.csr.halfH, 0.10, -36 * DEG, 36 * DEG, 18);
    // Radial coil mount brackets from CSR outer face (R = 3.55 m) directly to every coil's inboard point in both halves!
    const bracketGeoms = [];
    for (const cd of coilData) {
      for (const flipped of [false, true]) {
        const ip = flipped ? V(cd.innerPt.x, -cd.innerPt.y, -cd.innerPt.z) : cd.innerPt.clone();
        const rDir = V(ip.x, ip.y, 0).normalize();
        const zClamped = Math.max(-D.csr.halfH + 0.15, Math.min(D.csr.halfH - 0.15, ip.z));
        const anchor = V(rDir.x * (D.csr.rOut - 0.02), rDir.y * (D.csr.rOut - 0.02), zClamped);
        const s = strutBetween(anchor, ip, D.csr.bracketR, 10);
        if (s) bracketGeoms.push(s);
      }
    }
    const csrBracketsMerged = merge(bracketGeoms);

    // Cryostat outer vessel & thermal shield (72° module spanning -36°..+36°, rotated into Modules 3 & 4)
    const ovShell = buildRectTorusSector(D.ov.rIn, D.ov.rOut, D.ov.halfH, D.ov.wall, -36 * DEG, 36 * DEG, 28);
    const ovShield = buildRectTorusSector(
      D.ov.rIn + D.ov.shieldInset, D.ov.rOut - D.ov.shieldInset,
      D.ov.halfH - D.ov.shieldInset, D.ov.shieldWall,
      -36 * DEG, 36 * DEG, 28
    );

    // Plasma vessel half-module (0°–36°)
    const pvHalfGeom = buildVmecShell(0, Math.PI / D.nfp, D.pv.nPhi, 0, 2 * Math.PI, D.pv.nTheta, false, true, D.pv.gap, D.pv.gap + D.pv.wall);

    // Continuous 5-period plasma surface (closed in phi and theta)
    const plasmaGeom = buildVmecShell(0, 2 * Math.PI, D.plasma.nPhi, 0, 2 * Math.PI, D.plasma.nTheta, true, true, null, 0);

    // Island divertor unit in base half-module (phi 5°–29°, theta upper helical band -> verify +Z centroid!)
    const divPhi0 = 5 * DEG, divPhi1 = 29 * DEG;
    const divTh0 = 0.65, divTh1 = 2.05; // test centroid Z
    const divMid = evalVmec((divTh0 + divTh1) / 2, (divPhi0 + divPhi1) / 2);
    const divNormal = divMid.norm.clone();
    const divTargets = buildVmecShell(divPhi0, divPhi1, 14, divTh0 + 0.12, divTh1 - 0.12, 10, false, false, D.divertor.targetOffset, D.divertor.targetOffset + D.divertor.targetT);
    const divBaffles = buildVmecShell(divPhi0 - 1.5 * DEG, divPhi1 + 1.5 * DEG, 14, divTh0, divTh1, 10, false, false, D.divertor.baffleOffset, D.divertor.baffleOffset + D.divertor.baffleT);
    const divFrame = buildVmecShell(divPhi0 - 1.0 * DEG, divPhi1 + 1.0 * DEG, 12, divTh0 + 0.08, divTh1 - 0.08, 8, false, false, D.divertor.frameOffset, D.divertor.frameOffset + D.divertor.frameT);
    // In-vessel copper control coil: closed loop behind the baffles at coilOffset
    const ccPts = [];
    const nEdge = 10;
    const pushCC = (phi, th) => {
      const { pos, norm } = evalVmec(th, phi);
      ccPts.push(pos.clone().addScaledVector(norm, D.divertor.coilOffset));
    };
    for (let i = 0; i < nEdge; i++) pushCC(divPhi0 + (i / nEdge) * (divPhi1 - divPhi0), divTh0 + 0.15);
    for (let i = 0; i < nEdge; i++) pushCC(divPhi1, divTh0 + 0.15 + (i / nEdge) * (divTh1 - divTh0 - 0.30));
    for (let i = 0; i < nEdge; i++) pushCC(divPhi1 - (i / nEdge) * (divPhi1 - divPhi0), divTh1 - 0.15);
    for (let i = 0; i < nEdge; i++) pushCC(divPhi0, divTh1 - 0.15 - (i / nEdge) * (divTh1 - divTh0 - 0.30));
    const ccFrames = rmf(ccPts);
    const divControlCoil = sweepProfile(ccPts, ccFrames, rectProfile(D.divertor.coilR * 1.4, D.divertor.coilR * 1.8));
    const divBaseUpper = divMid.Z >= 0;

    // Representative equatorial port at phi = +8° in base half-module (z = 0), extending radially outward along phi = 8°
    const portPhi = D.port.phiDeg * DEG;
    const portRDir = V(Math.cos(portPhi), Math.sin(portPhi), 0);
    const portTDir = V(-Math.sin(portPhi), Math.cos(portPhi), 0);
    // Find exact plasma vessel outer radius at (phi = 8°, z ~ 0, outboard)
    let portStartR = 6.2;
    for (let it = 0; it < 64; it++) {
      const th = (it / 64) * 2 * Math.PI;
      const e = evalVmec(th, portPhi);
      if (Math.abs(e.Z) < 0.15 && e.R > 5.8) {
        portStartR = Math.max(portStartR, e.R + D.pv.gap + 0.01);
      }
    }
    const pfStart = D.port.faceR - D.flange.t;
    const toPortX = (r0) => basis(portTDir, Z, portRDir, portRDir.clone().multiplyScalar(r0));
    const holes = Array.from({ length: D.flange.holes }, (_, i) => {
      const t = ((i + 0.5) / D.flange.holes) * Math.PI * 2;
      return { x: D.flange.boltR * Math.cos(t), y: D.flange.boltR * Math.sin(t), r: D.flange.holeR };
    });
    const portDuct = at(ring(D.port.rOut - D.port.wall, D.port.rOut, pfStart - portStartR, [], 36), toPortX(portStartR));
    // Five corrugated expansion bellows convolutions welded on the port duct
    const bList = [];
    for (let i = 0; i < D.port.bellowsRings; i++) {
      const rb = D.port.bellowsStart + ((i + 0.5) / D.port.bellowsRings) * (D.port.bellowsEnd - D.port.bellowsStart);
      bList.push(at(ring(D.port.rOut - 0.002, D.port.rOut + 0.042, 0.022, [], 32), toPortX(rb - 0.011)));
    }
    const portBellows = merge(bList);
    const portFlange = at(ring(D.port.rOut - D.port.wall, D.flange.r, D.flange.t, holes, 48), toPortX(pfStart));
    const gasketGeom = at(ring(D.glass.r + 0.012, D.flange.boltR - D.flange.holeR - 0.008, D.gasket.t, [], 48), toPortX(D.port.faceR));
    const cfStart = D.port.faceR + D.gasket.t;
    const cfEnd = cfStart + D.flange.t;
    const coverFlange = at(ring(D.glass.r, D.flange.r, D.flange.t, holes, 48), toPortX(cfStart));
    const glassGeom = dropFlat(new THREE.CylinderGeometry(D.glass.r, D.glass.r, D.glass.t, 36));
    glassGeom.deleteAttribute('uv');
    glassGeom.applyMatrix4(basis(Z, portRDir, portTDir, portRDir.clone().multiplyScalar(cfStart + D.flange.t * 0.5)));
    const boltMats = holes.map((h) => {
      const p = portRDir.clone().multiplyScalar(cfEnd).addScaledVector(portTDir, h.x).addScaledVector(Z, h.y);
      return basis(Z, portRDir, portTDir, p); // local +y along portRDir
    });
    const nutMats = holes.map((h) => {
      const p = portRDir.clone().multiplyScalar(pfStart - D.nut.h).addScaledVector(portTDir, h.x).addScaledVector(Z, h.y);
      return basis(portTDir, Z, portRDir, p); // local +z along portRDir
    });
    const bGeom = boltGeom(D.bolt);
    const nGeom = hexNut(D.nut.af, D.nut.h, D.nut.bore);

    // ---------- Assemble all 5 field periods by exact stellarator symmetry ----------
    const plasmaGroup = new THREE.Group();
    rootGroup.add(plasmaGroup);
    const plasmaPc = piece('plasma', plasmaGroup, { label: 'Standard config (EIM/EJM)', apart: V(0, 0, 0), detach: V(0, 0, 0) });
    add(plasmaPc, plasmaGeom, 'plasma', { sub: 'Last closed flux surface' });

    for (let k = 0; k < D.nfp; k++) {
      const a0 = k * 72;
      const a1 = a0 + 36;
      const b0 = (a0 - 36 + 360) % 360;
      const mod = k + 1;
      const modRad = V(Math.cos(a0 * DEG), Math.sin(a0 * DEG), 0);

      // Module-level group (used by CSR and cryostat cutaway Modules 3 & 4)
      const mg = new THREE.Group();
      mg.applyMatrix4(rotZ(a0));
      rootGroup.add(mg);

      const csrPc = piece('supportRing', mg, {
        label: `Module ${mod} (${b0}°–${a1}°)`,
        apart: V(0, 0, -2.4),
        detach: V(0, 0, -1.6),
      });
      add(csrPc, csrShell, 'steel2', { sub: 'Support ring segment' });
      add(csrPc, csrBracketsMerged, 'steel', { sub: 'Coil mount brackets', ex: V(0.55, 0, 0) });

      // Cryostat outer vessel cutaway: Modules 3 & 4 (k === 2, 3 -> 108°..252°) face away from the home camera (-56°)
      if (k === 2 || k === 3) {
        const ovPc = piece('outerVessel', mg, {
          label: `Module ${mod} (${b0}°–${a1}°)`,
          apart: V(4.2, 0, 1.4),
          detach: V(2.0, 0, 1.0),
        });
        add(ovPc, ovShell, 'steel', { sub: 'Outer shell' });
        add(ovPc, ovShield, 'steel2', { sub: 'Thermal shield', ex: V(-0.9, 0, 0) });
      }

      // Two stellarator-symmetric half-modules per period: A (unflipped) and B (FLIP = diag(1, -1, -1), det = +1)
      for (const half of ['A', 'B']) {
        const hg = new THREE.Group();
        const mat = rotZ(a0);
        if (half === 'B') mat.multiply(FLIP);
        hg.applyMatrix4(mat);
        rootGroup.add(hg);

        const span = half === 'A' ? `${a0}°–${a1}°` : `${b0}°–${a0}°`;
        const halfLabel = `Module ${mod}, half ${half} (${span})`;
        // Home camera sits at az = -56° (Module 1 half B / Module 5 half A face it; Module 1 half A wraps toward +y).
        const isFront = k === 0;
        const isPvFront = k === 0 || (k === 4 && half === 'A');

        // 5 non-planar + 2 planar coils
        for (const cd of coilData) {
          const outDir = cd.rad.clone();
          const cp = piece(cd.id, hg, {
            label: halfLabel,
            front: isFront,
            apart: outDir.clone().multiplyScalar(cd.isPlanar ? 2.8 : 1.9),
            detach: outDir.clone().multiplyScalar(1.2),
          });
          add(cp, cd.wpGeom, cd.isPlanar ? 'planar' : 'coil', { sub: 'Winding pack' });
          add(cp, cd.caseGeom, 'steel2', { sub: 'Coil casing', ex: outDir.clone().multiplyScalar(0.55) });
        }

        // Inter-coil supports (fixed struts)
        const icp = piece('interCoil', hg, {
          label: halfLabel,
          front: isFront,
          apart: V(1.3, 0, 0.3),
          detach: V(0.8, 0, 0.2),
        });
        add(icp, interCoilMerged, 'steel', { sub: 'Lateral support struts' });

        // Plasma vessel (all 10 half-modules drawn; front pieces hide in Cutaway to expose divertor & plasma)
        const pvp = piece('plasmaVessel', hg, {
          label: halfLabel,
          front: isPvFront,
          apart: V(0.75, 0, 0),
          detach: V(0.5, 0, 0),
        });
        add(pvp, pvHalfGeom, 'steel', { sub: 'Vessel half-module' });

        // Island divertor unit (10 total: upper in one half, lower in the flipped half)
        const isUpper = half === 'A' ? divBaseUpper : !divBaseUpper;
        const zs = divBaseUpper ? 1 : -1; // FLIP negates local z for half B, so base-frame sign keeps both halves moving away from z = 0
        const divEx = divNormal.clone().multiplyScalar(-1); // pull inward toward plasma / away from wall
        const dvp = piece('divertor', hg, {
          label: `Module ${mod}, ${isUpper ? 'upper' : 'lower'} unit (${span})`,
          apart: V(-0.35, 0, 0.55 * zs),
          detach: V(0.2, 0, 0.3 * zs),
        });
        add(dvp, divTargets, 'carbon', { sub: 'Target plates', ex: divEx.clone().multiplyScalar(0.36) });
        add(dvp, divBaffles, 'steel2', { sub: 'Baffle plates', ex: divEx.clone().multiplyScalar(0.22) });
        add(dvp, divFrame, 'steel', { sub: 'Support frame', ex: divEx.clone().multiplyScalar(0.10) });
        add(dvp, divControlCoil, 'copper', { sub: 'Control coil', ex: divNormal.clone().multiplyScalar(0.16) });

        // Representative equatorial port + bolted cover flange at ±8°
        const portDeg = half === 'A' ? a0 + D.port.phiDeg : (a0 - D.port.phiDeg + 360) % 360;
        const pp = piece('ports', hg, {
          label: `Module ${mod}, half ${half} port at ${portDeg}°`,
          front: isFront,
          apart: portRDir.clone().multiplyScalar(2.9),
          detach: portRDir.clone().multiplyScalar(1.1),
        });
        add(pp, portDuct, 'steel', { sub: 'Port duct' });
        add(pp, portBellows, 'steel2', { sub: 'Expansion bellows' });
        add(pp, portFlange, 'steel2', { sub: 'Port flange' }); // welded: ex = 0

        const cpv = piece('portCovers', hg, {
          label: `Module ${mod}, half ${half} cover at ${portDeg}°`,
          front: isFront,
          apart: portRDir.clone().multiplyScalar(4.1),
          detach: portRDir.clone().multiplyScalar(1.4),
        });
        add(cpv, coverFlange, 'steel2', { sub: 'Cover flange', ex: portRDir.clone().multiplyScalar(0.22) });
        add(cpv, glassGeom, 'glass', { sub: 'Window glass', ex: portRDir.clone().multiplyScalar(0.22) });
        add(cpv, gasketGeom, 'copper', { sub: 'Seal gasket', ex: portRDir.clone().multiplyScalar(0.11) });
        addInst(cpv, bGeom, 'bolt', boltMats, { sub: `${D.flange.holes} bolts`, ex: portRDir.clone().multiplyScalar(0.36) });
        addInst(cpv, nGeom, 'bolt', nutMats, { sub: `${D.flange.holes} nuts`, ex: portRDir.clone().multiplyScalar(-0.11) });
      }
      // Keep modRad referenced cleanly for future use
      void modRad;
    }

    return { root: rootGroup, pieces, dims: D, divBaseUpper };
  }

  root.MachineGeometry = { build, dims: D };
})(typeof window !== 'undefined' ? window : globalThis);
