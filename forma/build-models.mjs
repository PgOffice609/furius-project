import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const formaDir = __dirname;
const modelsDir = path.join(rootDir, 'public', 'models');
const blueprintsDir = path.join(rootDir, 'public', 'blueprints');
const formaCliMjs = path.join(rootDir, 'node_modules', 'forma-3d', 'bin', 'forma.mjs');

fs.mkdirSync(modelsDir, { recursive: true });
fs.mkdirSync(blueprintsDir, { recursive: true });

const f = (n) => Number(n).toFixed(3);

// ============================================================================
// GERADOR PARAMÉTRICO DE ARQUIVOS .FORMA PARA A FROTA REAL FURIUS BARCOS
// ============================================================================
function generateBoatForma(cfg) {
  const {
    id,
    title,
    sternS,
    bowS,
    halfBeam,
    keelDepth,
    deckZ,
    consoleMode, // 'single' | 'dual' | 'wrap' | 'fighter'
    fourSeats,
    hasGrabRails,
    hasTrimTabs,
    hasSideIntakes,
    extraBowSocket,
  } = cfg;

  const L = bowS - sternS;
  const sAt = (u) => sternS + u * L; // u in 0 (stern) .. 1 (bow)
  // Remember: after rot(90,0,0), station s maps to Y_forma = -s!
  // So stern (u=0, s=sternS < 0) -> Y_forma = -sternS > 0 (+Y is Stern, -Z in Three.js)
  // And bow  (u=1, s=bowS   > 0) -> Y_forma = -bowS   < 0 (-Y is Bow,   +Z in Three.js)
  const yAt = (u) => -sAt(u);

  const hb = halfBeam;
  const kd = keelDepth;
  const dz = deckZ;

  // Cockpit cutout bounds along Y_forma (between bow deck and stern deck)
  const ckFrontY = yAt(0.54); // negative (forward)
  const ckBackY = yAt(0.24);  // positive (aft)
  const ckLen = ckBackY - ckFrontY;
  const ckCenterY = (ckFrontY + ckBackY) * 0.5;
  const ckWidth = hb * 1.56;

  // Splashwell at transom (proportional to L so zero overlap with bilge hatch on any hull)
  const swLen = L * 0.052;
  const swY = yAt(0.032);

  // Bow & Stern Hatch Layout coordinates (strictly non-overlapping across all 5 hulls)
  const anchorY = yAt(0.855);
  const pedalY = yAt(0.760);
  const bowSocketY = yAt(0.705);
  const bowCenterY = yAt(0.618);
  const bowCenterLen = L * 0.130;
  const rodY = yAt(0.655);
  const rodLen = L * 0.200;
  const rodX = hb * 0.54;
  const sternSocketY = yAt(0.216);
  const liveY = yAt(0.158);
  const liveLen = L * 0.068;
  const bilgeY = yAt(0.090);
  const bilgeLen = L * 0.046;

  // Seat Pedestal Socket positions (Furos dos Bancos 3/4")
  const sockets = [
    [0, bowSocketY, dz + 0.006], // Bow casting seat socket (on structural bridge)
    [0, sternSocketY, dz + 0.006], // Stern casting seat socket
    [0, ckCenterY + 0.06, 0.056], // Cockpit center base socket
  ];
  if (extraBowSocket) {
    sockets.push([-hb * 0.27, yAt(0.715), dz + 0.006]);
  }

  const socketAtList = sockets.map(([x, y, z]) => `(${f(x)}, ${f(y)}, ${f(z)})`).join(', ');
  const boreAtList = sockets.map(([x, y, z]) => `(${f(x)}, ${f(y)}, ${f(z - 0.04)})`).join(', ');

  // Hatches (Tampas) definitions: [w, l, cx, cy, latchX, latchY]
  const hatches = [
    [hb * 0.36, 0.34, 0, anchorY, 0, anchorY + 0.10],
    [hb * 0.27, rodLen, -rodX, rodY, -rodX + 0.06, rodY],
    [hb * 0.27, rodLen,  rodX, rodY,  rodX - 0.06, rodY],
    [hb * 0.50, bowCenterLen, 0, bowCenterY, 0, bowCenterY + bowCenterLen * 0.32],
    [hb * 0.48, liveLen, -hb * 0.28, liveY, -hb * 0.28, liveY - liveLen * 0.32],
    [hb * 0.48, liveLen,  hb * 0.28, liveY,  hb * 0.28, liveY - liveLen * 0.32],
    [hb * 0.62, bilgeLen, 0, bilgeY, 0, bilgeY - bilgeLen * 0.28],
  ];

  const wellCuts = hatches
    .map(
      ([w, l, cx, cy], idx) =>
        `_well_${idx} = box(${f(w + 0.018)}, ${f(l + 0.018)}, 0.22, at=(${f(cx)}, ${f(cy)}, ${f(dz - 0.09)}))`
    )
    .join('\n');

  const wellCutOps = hatches.map((_, idx) => `  | cut(_well_${idx})`).join('\n');

  const lidDefs = hatches
    .map(
      ([w, l, cx, cy, lx, ly], idx) =>
        `_lid_${idx} = make_lid(${f(w)}, ${f(l)}, ${f(cx)}, ${f(cy)}, ${f(dz - 0.008)}, ${f(lx)}, ${f(ly)})`
    )
    .join('\n');

  const lidUnionOps = hatches
    .slice(1)
    .map((_, idx) => `  | add(_lid_${idx + 1})`)
    .join('\n');

  const latchCoords = hatches
    .map(([, , , , lx, ly]) => `(${f(lx)}, ${f(ly)}, ${f(dz + 0.004)})`)
    .join(',\n  ');

  const hingeCoords = hatches
    .map(([, l, cx, cy]) => `(${f(cx)}, ${f(cy - l * 0.48)}, ${f(dz + 0.005)})`)
    .join(',\n  ');

  // Consoles & Windshields by model configuration
  const helmX = hb * 0.43;
  const consoleY = ckFrontY + 0.30;
  const shieldTopZ = consoleMode === 'fighter' ? dz + 0.36 : dz + 0.43;

  let consoleBlock = '';
  let shieldBlock = '';
  if (consoleMode === 'single') {
    consoleBlock = `consoles = (_console_pod | move(${f(helmX)}, ${f(consoleY)}, 0))
  | group("cockpit")
  | mat("carbon_console", color=(0.07, 0.07, 0.09), metallic=0.55, roughness=0.26)`;
    shieldBlock = `windshields = (_shield | move(${f(helmX)}, ${f(consoleY)}, 0))
  | group("cockpit")
  | mat("smoked_glass", color=(0.06, 0.06, 0.08, 0.68), metallic=0.22, roughness=0.05, alpha=0.68)`;
  } else if (consoleMode === 'dual') {
    consoleBlock = `consoles = (_console_pod | move(${f(helmX)}, ${f(consoleY)}, 0))
  | add(_console_pod | move(${f(-helmX)}, ${f(consoleY)}, 0))
  | add(box(${f(hb * 0.26)}, 0.38, 0.17, at=(0, ${f(consoleY - 0.05)}, 0.135)) | bevel(top_rim, 0.014))
  | group("cockpit")
  | mat("carbon_console", color=(0.07, 0.07, 0.09), metallic=0.55, roughness=0.26)`;
    shieldBlock = `windshields = (_shield | move(${f(helmX)}, ${f(consoleY)}, 0))
  | add(_shield | move(${f(-helmX)}, ${f(consoleY)}, 0))
  | group("cockpit")
  | mat("smoked_glass", color=(0.06, 0.06, 0.08, 0.68), metallic=0.22, roughness=0.05, alpha=0.68)`;
  } else {
    // 'wrap' or 'fighter' offshore bridge with central walk-through step
    consoleBlock = `consoles = (_console_pod | move(${f(helmX)}, ${f(consoleY)}, 0))
  | add(_console_pod | move(${f(-helmX)}, ${f(consoleY)}, 0))
  | add(box(${f(hb * 0.34)}, 0.40, 0.18, at=(0, ${f(consoleY - 0.05)}, 0.140)) | bevel(top_rim, 0.016))
  | group("cockpit")
  | mat("carbon_console", color=(0.07, 0.07, 0.09), metallic=0.58, roughness=0.24)`;
    shieldBlock = `windshields = loft([
  (${f(dz + 0.20)}, [(${f(-hb * 0.72)}, -0.22), (${f(hb * 0.72)}, -0.22), (${f(hb * 0.70)}, -0.17), (${f(-hb * 0.70)}, -0.17)]),
  (${f(shieldTopZ)}, [(${f(-hb * 0.62)},  0.10), (${f(hb * 0.62)},  0.10), (${f(hb * 0.60)},  0.15), (${f(-hb * 0.60)},  0.15)])
])
  | move(0, ${f(consoleY)}, 0)
  | group("cockpit")
  | mat("smoked_glass", color=(0.05, 0.05, 0.07, 0.72), metallic=0.25, roughness=0.04, alpha=0.72)`;
  }

  // Seats (2 or 4 high-back racing bucket seats with pass-through holes!)
  const frontSeatY = consoleY + 0.56;
  const rearSeatY = frontSeatY + 0.62;
  const seatsExpr = fourSeats
    ? `bucket_seats = (_seat_shell | move(${f(helmX)}, ${f(frontSeatY)}, 0))
  | add(_seat_shell | move(${f(-helmX)}, ${f(frontSeatY)}, 0))
  | add(_seat_shell | move(${f(helmX * 0.92)}, ${f(rearSeatY)}, 0))
  | add(_seat_shell | move(${f(-helmX * 0.92)}, ${f(rearSeatY)}, 0))
  | group("cockpit")
  | mat("seat_upholstery", color=(0.08, 0.08, 0.10), metallic=0.18, roughness=0.58)

seat_violet_trim = box(0.22, 0.08, 0.04, at=(${f(helmX)}, ${f(frontSeatY + 0.25)}, 0.69))
  | add(box(0.22, 0.08, 0.04, at=(${f(-helmX)}, ${f(frontSeatY + 0.25)}, 0.69)))
  | add(box(0.22, 0.08, 0.04, at=(${f(helmX * 0.92)}, ${f(rearSeatY + 0.25)}, 0.69)))
  | add(box(0.22, 0.08, 0.04, at=(${f(-helmX * 0.92)}, ${f(rearSeatY + 0.25)}, 0.69)))
  | group("cockpit")
  | mat("hull_accent", color=(0.55, 0.36, 0.96), metallic=0.45, roughness=0.28)`
    : `bucket_seats = (_seat_shell | move(${f(helmX)}, ${f(frontSeatY)}, 0))
  | add(_seat_shell | move(${f(-helmX)}, ${f(frontSeatY)}, 0))
  | add(box(${f(hb * 0.26)}, 0.38, 0.08, at=(0, ${f(frontSeatY + 0.04)}, 0.16)) | bevel(all, 0.02))
  | group("cockpit")
  | mat("seat_upholstery", color=(0.08, 0.08, 0.10), metallic=0.18, roughness=0.58)

seat_violet_trim = box(0.22, 0.08, 0.04, at=(${f(helmX)}, ${f(frontSeatY + 0.25)}, 0.69))
  | add(box(0.22, 0.08, 0.04, at=(${f(-helmX)}, ${f(frontSeatY + 0.25)}, 0.69)))
  | group("cockpit")
  | mat("hull_accent", color=(0.55, 0.36, 0.96), metallic=0.45, roughness=0.28)`;

  // Optional Grab Rails (Brabus 600) & Hydraulic Trim Tabs (V8 Apex / GT-R 750)
  const grabRailsExpr = hasGrabRails
    ? `grab_rails = tube([(${f(-hb * 0.78)}, ${f(yAt(0.57))}, ${f(dz)}), (${f(-hb * 0.72)}, ${f(yAt(0.68))}, ${f(dz + 0.09)}), (${f(-hb * 0.52)}, ${f(yAt(0.82))}, ${f(dz + 0.09)}), (${f(-hb * 0.46)}, ${f(yAt(0.86))}, ${f(dz)})], r=0.015)
  | add(tube([(${f(hb * 0.78)}, ${f(yAt(0.57))}, ${f(dz)}), (${f(hb * 0.72)}, ${f(yAt(0.68))}, ${f(dz + 0.09)}), (${f(hb * 0.52)}, ${f(yAt(0.82))}, ${f(dz + 0.09)}), (${f(hb * 0.46)}, ${f(yAt(0.86))}, ${f(dz)})], r=0.015))
  | group("cockpit")
  | mat("chrome_steel", color=(0.94, 0.95, 0.97), metallic=0.96, roughness=0.08)`
    : '';

  const trimTabsExpr = hasTrimTabs
    ? `trim_tabs = (box(0.28, 0.24, 0.014) | rot(8, 0, 0) | move(${f(-hb * 0.56)}, ${f(yAt(0.0) + 0.11)}, ${f(-kd * 0.48)}))
  | add(box(0.28, 0.24, 0.014) | rot(8, 0, 0) | move(${f(hb * 0.56)}, ${f(yAt(0.0) + 0.11)}, ${f(-kd * 0.48)}))
  | add(cyl(0.012, 0.20) | rot(-28, 0, 0) | move(${f(-hb * 0.56)}, ${f(yAt(0.0) + 0.06)}, ${f(-kd * 0.26)}))
  | add(cyl(0.012, 0.20) | rot(-28, 0, 0) | move(${f(hb * 0.56)}, ${f(yAt(0.0) + 0.06)}, ${f(-kd * 0.26)}))
  | group("hull")
  | mat("chrome_steel", color=(0.90, 0.91, 0.94), metallic=0.95, roughness=0.10)`
    : '';

  const sideIntakeCut = hasSideIntakes
    ? `  | cut(box(0.14, 0.95, 0.065, at=(${f(-hb * 0.98)}, ${f(yAt(0.32))}, ${f(dz - 0.11)})))\n  | cut(box(0.14, 0.95, 0.065, at=(${f(hb * 0.98)}, ${f(yAt(0.32))}, ${f(dz - 0.11)})))`
    : '';

  const frontStepMetalAdd =
    consoleMode === 'single'
      ? `\n  | add(box(${f(hb * 0.36)}, 0.24, 0.14, at=(${f(-hb * 0.32)}, ${f(ckFrontY + 0.14)}, 0.110)))`
      : '';

  const extraBowSocketCut = extraBowSocket
    ? `\n    | cut(cyl(0.104, 0.08, segs=28, at=(${f(-hb * 0.27)}, ${f(yAt(0.715))}, ${f(dz + 0.007)})))`
    : '';

  const bowGrabRailCuts = hasGrabRails
    ? `\n    | cut(cyl(0.028, 0.08, segs=18, at=(${f(-hb * 0.78)}, ${f(yAt(0.57))}, ${f(dz + 0.007)})))\n    | cut(cyl(0.028, 0.08, segs=18, at=(${f(hb * 0.78)}, ${f(yAt(0.57))}, ${f(dz + 0.007)})))\n    | cut(cyl(0.028, 0.08, segs=18, at=(${f(-hb * 0.46)}, ${f(yAt(0.86))}, ${f(dz + 0.007)})))\n    | cut(cyl(0.028, 0.08, segs=18, at=(${f(hb * 0.46)}, ${f(yAt(0.86))}, ${f(dz + 0.007)})))`
    : '';

  const rearSeatsPedestalCuts = fourSeats
    ? `\n    | cut(cyl(0.052, 0.06, segs=20, at=(${f(helmX * 0.92)}, ${f(rearSeatY + 0.04)}, 0.056)))\n    | cut(cyl(0.052, 0.06, segs=20, at=(${f(-helmX * 0.92)}, ${f(rearSeatY + 0.04)}, 0.056)))`
    : '';

  const frontStepEvaExpr =
    consoleMode === 'single'
      ? `(box(${f(hb * 0.32)}, 0.20, 0.009, at=(${f(-hb * 0.32)}, ${f(ckFrontY + 0.14)}, 0.185)) | bevel(vertical, 0.012))`
      : consoleMode === 'dual'
      ? `(box(${f(hb * 0.22)}, 0.34, 0.009, at=(0, ${f(consoleY - 0.05)}, 0.225)) | bevel(vertical, 0.012))`
      : `(box(${f(hb * 0.30)}, 0.36, 0.009, at=(0, ${f(consoleY - 0.05)}, 0.235)) | bevel(vertical, 0.012))`;

  const betweenSeatsStepEvaAdd = !fourSeats
    ? `\n  | add(box(${f(hb * 0.22)}, 0.34, 0.009, at=(0, ${f(frontSeatY + 0.04)}, 0.205)) | bevel(vertical, 0.012))`
    : '';

  return `# ============================================================================
# ${title} — GENERATED FORMA-PIPE CAD SPECIFICATION (${id}.forma)
# Watertight Polyhedral B-Rep Assembly (Tampas, Furos dos Bancos, Stepped-V)
# ============================================================================

def ring6(cx, cy, cz, r) = [(cx + r * cos(2 * pi * i / 6), cy + r * sin(2 * pi * i / 6), cz) for i in range(6)]
def make_lid(w, l, cx, cy, cz, lx, ly) = box(w, l, 0.026, at=(cx, cy, cz)) | bevel(vertical, 0.018) | bevel(top_rim, 0.005) | cut(cyl(0.036, 0.04, segs=24, at=(lx, ly, cz + 0.010)))

# 1. MULTI-STATION LOFTED STEPPED-V NAVAL ALUMINUM HULL (FLUSH DECK TOP Z=${f(dz)})
_hull_outer = loft([
  (${f(sAt(0.00))}, [(${f(-hb * 0.92)}, ${f(dz)}), (${f(-hb * 0.89)}, 0.08), (${f(-hb * 0.78)}, ${f(-kd * 0.52)}), (${f(-hb * 0.38)}, ${f(-kd * 0.82)}), (0.0, ${f(-kd)}), (${f(hb * 0.38)}, ${f(-kd * 0.82)}), (${f(hb * 0.78)}, ${f(-kd * 0.52)}), (${f(hb * 0.89)}, 0.08), (${f(hb * 0.92)}, ${f(dz)})]),
  (${f(sAt(0.26))}, [(${f(-hb * 0.97)}, ${f(dz)}), (${f(-hb * 0.93)}, 0.08), (${f(-hb * 0.82)}, ${f(-kd * 0.54)}), (${f(-hb * 0.40)}, ${f(-kd * 0.84)}), (0.0, ${f(-kd * 1.02)}), (${f(hb * 0.40)}, ${f(-kd * 0.84)}), (${f(hb * 0.82)}, ${f(-kd * 0.54)}), (${f(hb * 0.93)}, 0.08), (${f(hb * 0.97)}, ${f(dz)})]),
  (${f(sAt(0.48))}, [(${f(-hb * 1.00)}, ${f(dz)}), (${f(-hb * 0.95)}, 0.09), (${f(-hb * 0.83)}, ${f(-kd * 0.46)}), (${f(-hb * 0.40)}, ${f(-kd * 0.75)}), (0.0, ${f(-kd * 0.92)}), (${f(hb * 0.40)}, ${f(-kd * 0.75)}), (${f(hb * 0.83)}, ${f(-kd * 0.46)}), (${f(hb * 0.95)}, 0.09), (${f(hb * 1.00)}, ${f(dz)})]),
  (${f(sAt(0.68))}, [(${f(-hb * 0.94)}, ${f(dz)}), (${f(-hb * 0.88)}, 0.10), (${f(-hb * 0.74)}, ${f(-kd * 0.38)}), (${f(-hb * 0.35)}, ${f(-kd * 0.65)}), (0.0, ${f(-kd * 0.82)}), (${f(hb * 0.35)}, ${f(-kd * 0.65)}), (${f(hb * 0.74)}, ${f(-kd * 0.38)}), (${f(hb * 0.88)}, 0.10), (${f(hb * 0.94)}, ${f(dz)})]),
  (${f(sAt(0.84))}, [(${f(-hb * 0.68)}, ${f(dz)}), (${f(-hb * 0.60)}, 0.14), (${f(-hb * 0.45)}, ${f(-kd * 0.18)}), (${f(-hb * 0.20)}, ${f(-kd * 0.38)}), (0.0, ${f(-kd * 0.50)}), (${f(hb * 0.20)}, ${f(-kd * 0.38)}), (${f(hb * 0.45)}, ${f(-kd * 0.18)}), (${f(hb * 0.60)}, 0.14), (${f(hb * 0.68)}, ${f(dz)})]),
  (${f(sAt(0.95))}, [(${f(-hb * 0.30)}, ${f(dz)}), (${f(-hb * 0.24)}, 0.20), (${f(-hb * 0.14)}, 0.05), (${f(-hb * 0.06)}, -0.02), (0.0, -0.05), (${f(hb * 0.06)}, -0.02), (${f(hb * 0.14)}, 0.05), (${f(hb * 0.24)}, 0.20), (${f(hb * 0.30)}, ${f(dz)})]),
  (${f(sAt(1.00))}, [(-0.06, ${f(dz + 0.003)}), (-0.05, 0.27), (-0.03, 0.21), (-0.015, 0.18), (0.0, 0.17), (0.015, 0.18), (0.03, 0.21), (0.05, 0.27), (0.06, ${f(dz + 0.003)})])
]) | rot(90, 0, 0)

_cockpit_cut = box(${f(ckWidth)}, ${f(ckLen)}, 0.52, at=(0, ${f(ckCenterY)}, ${f(dz - 0.04)}))
_splashwell_cut = box(${f(hb * 0.92)}, ${f(swLen)}, 0.28, at=(0, ${f(swY)}, ${f(dz - 0.02)})) | bevel(vertical, 0.05)
_pedal_tray = box(0.28, 0.36, 0.12, at=(0, ${f(pedalY)}, ${f(dz + 0.01)})) | bevel(vertical, 0.025)
_pedestal_bore = cyl(0.030, 0.32, segs=24)

${wellCuts}

hull_body = _hull_outer
  | cut(_cockpit_cut)
  | cut(_splashwell_cut)
  | cut(_pedal_tray)
${wellCutOps}
  | cut(_pedestal_bore, at=[${boreAtList}])
${sideIntakeCut}
  | smooth(angle=38)
  | group("hull")
  | mat("hull_paint", color=(0.34, 0.06, 0.50), metallic=0.64, roughness=0.16)

# Perimeter Extruded Rub-Rail & Racing Side Graphic
hull_rubrail = tube([
  (${f(-hb * 0.92)}, ${f(yAt(0.0))}, ${f(dz)}),
  (${f(-hb * 0.98)}, ${f(yAt(0.26))}, ${f(dz)}),
  (${f(-hb * 1.01)}, ${f(yAt(0.48))}, ${f(dz)}),
  (${f(-hb * 0.95)}, ${f(yAt(0.68))}, ${f(dz)}),
  (${f(-hb * 0.69)}, ${f(yAt(0.84))}, ${f(dz)}),
  (${f(-hb * 0.31)}, ${f(yAt(0.95))}, ${f(dz)}),
  (0.0, ${f(yAt(1.0))}, ${f(dz + 0.003)}),
  (${f( hb * 0.31)}, ${f(yAt(0.95))}, ${f(dz)}),
  (${f( hb * 0.69)}, ${f(yAt(0.84))}, ${f(dz)}),
  (${f( hb * 0.95)}, ${f(yAt(0.68))}, ${f(dz)}),
  (${f( hb * 1.01)}, ${f(yAt(0.48))}, ${f(dz)}),
  (${f( hb * 0.98)}, ${f(yAt(0.26))}, ${f(dz)}),
  (${f( hb * 0.92)}, ${f(yAt(0.0))}, ${f(dz)})
], r=0.024)
  | group("hull")
  | mat("matte_rubrail", color=(0.06, 0.06, 0.08), metallic=0.25, roughness=0.65)

hull_transom_trim = box(${f(hb * 1.84)}, 0.045, 0.045, at=(0, ${f(yAt(0.0))}, ${f(dz)}))
  | group("hull")
  | mat("matte_rubrail", color=(0.06, 0.06, 0.08), metallic=0.25, roughness=0.65)

_slash_l = box(0.022, ${f(L * 0.62)}, 0.050, at=(${f(-hb * 0.96)}, ${f(yAt(0.38))}, ${f(dz - 0.14)})) | rot(0, 0, -2.0)
_slash_r = _slash_l | mirror(x)
hull_accent = _slash_l
  | add(_slash_r)
  | group("hull")
  | mat("hull_accent", color=(0.96, 0.96, 0.98), metallic=0.45, roughness=0.20)

${trimTabsExpr}

# Recessed Cockpit Floor, Access Steps, Compartment Floors & Aerated Livewell Divider/Spray Bar
deck_interior = box(${f(ckWidth - 0.02)}, ${f(ckLen - 0.02)}, 0.04, at=(0, ${f(ckCenterY)}, 0.03))
  | cut(_pedestal_bore, at=(0, ${f(ckCenterY + 0.06)}, 0.03))
  | add(box(${f(hb * 0.38)}, 0.24, 0.14, at=(0, ${f(ckBackY - 0.14)}, 0.110)))${frontStepMetalAdd}
  | add(box(${f(hb * 1.05)}, ${f(liveLen)}, 0.03, at=(0, ${f(liveY)}, ${f(dz - 0.18)})))
  | add(cyl(0.012, ${f(hb * 0.95)}, axis=x, at=(0, ${f(liveY - liveLen * 0.34)}, ${f(dz - 0.06)})))
  | group("deck")
  | mat("deck_metal", color=(0.10, 0.10, 0.13), metallic=0.65, roughness=0.42)

# 2. BEVELED DECK HATCHES (TAMPAS) + STAINLESS PERKO SLAM-LATCHES & PIANO HINGES
${lidDefs}

deck_hatches = _lid_0
${lidUnionOps}
  | group("hatches")
  | mat("hatch_aluminum", color=(0.14, 0.14, 0.17), metallic=0.72, roughness=0.34)

_latch_proto = pipe(0.034, 0.025, 0.012, segs=24)
  | add(box(0.044, 0.011, 0.010, at=(0, 0, 0.002)))
  | mat("chrome_steel", color=(0.92, 0.93, 0.95), metallic=0.96, roughness=0.08)

_hinge_proto = cyl(0.007, 0.18, segs=12, axis=x)
  | mat("chrome_steel", color=(0.86, 0.87, 0.90), metallic=0.95, roughness=0.12)

hatch_latches = inst(_latch_proto, at=[
  ${latchCoords}
], group="hatches")

hatch_hinges = inst(_hinge_proto, at=[
  ${hingeCoords}
], group="hatches")

# 3. MACHINED 6-BOLT STAINLESS PEDESTAL SEAT SOCKETS (FUROS DOS BANCOS 3/4")
_socket_plate = cyl(0.098, 0.015, segs=32)
  | bevel(top_rim, 0.004)
  | cut(cyl(0.031, 0.08, segs=24))
  | cut(cyl(0.0085, 0.06, segs=12), at=ring6(0, 0, 0, 0.072))
  | mat("chrome_steel", color=(0.92, 0.93, 0.96), metallic=0.96, roughness=0.09)

_socket_sleeve = pipe(0.031, 0.023, 0.10, segs=24, at=(0, 0, -0.046))
  | mat("anodized_black", color=(0.03, 0.03, 0.04), metallic=0.45, roughness=0.45)

seat_pedestal_flanges = inst(_socket_plate, at=[${socketAtList}], group="seat_bases")
seat_pedestal_sleeves = inst(_socket_sleeve, at=[${socketAtList}], group="seat_bases")

# 4. CONSOLES, WINDSHIELDS, WHEEL, CLEATS & RACE CUTOUT BUCKET SEATS
_console_pod = loft([
  (0.05, [(-0.31, -0.26), (0.31, -0.26), (0.33, 0.26), (-0.33, 0.26)]),
  (${f(dz + 0.14)}, [(-0.30, -0.24), (0.30, -0.24), (0.29, 0.20), (-0.29, 0.20)]),
  (${f(dz + 0.24)}, [(-0.24, -0.20), (0.24, -0.20), (0.20, 0.06), (-0.20, 0.06)])
]) | bevel(vertical, 0.02)

${consoleBlock}

_shield = loft([
  (${f(dz + 0.21)}, [(-0.28, -0.18), (0.28, -0.18), (0.27, -0.14), (-0.27, -0.14)]),
  (${f(shieldTopZ)}, [(-0.23,  0.05), (0.23,  0.05), (0.22,  0.09), (-0.22,  0.09)])
])

${shieldBlock}

_wheel = (torus(0.122, 0.015) | rot(68, 0, 0) | move(${f(helmX)}, ${f(consoleY + 0.27)}, ${f(dz + 0.13)}))
  | add(cyl(0.030, 0.08, segs=20, axis=y) | rot(-22, 0, 0) | move(${f(helmX)}, ${f(consoleY + 0.23)}, ${f(dz + 0.12)}))
  | add(box(0.21, 0.014, 0.016) | rot(-22, 0, 0) | move(${f(helmX)}, ${f(consoleY + 0.27)}, ${f(dz + 0.13)}))
  | add(box(0.016, 0.014, 0.11) | rot(-22, 0, 0) | move(${f(helmX)}, ${f(consoleY + 0.25)}, ${f(dz + 0.08)}))

_cleat = box(0.032, 0.17, 0.018, at=(0, 0, 0.022))
  | bevel(all, 0.004)
  | add(cyl(0.012, 0.03, segs=12, at=(0, -0.042, 0.008)))
  | add(cyl(0.012, 0.03, segs=12, at=(0,  0.042, 0.008)))

cockpit_hardware = _wheel
  | add(box(0.04, 0.16, 0.08, at=(${f(hb * 0.77)}, ${f(consoleY + 0.34)}, ${f(dz + 0.01)})))
  | add(cyl(0.012, 0.16) | rot(-24, 0, 0) | move(${f(hb * 0.77)}, ${f(consoleY + 0.31)}, ${f(dz + 0.09)}))
  | add(_cleat | move(${f(-hb * 0.81)}, ${f(yAt(0.08))}, ${f(dz)}))
  | add(_cleat | move(${f( hb * 0.81)}, ${f(yAt(0.08))}, ${f(dz)}))
  | add(_cleat | move(${f(-hb * 0.76)}, ${f(yAt(0.71))}, ${f(dz)}))
  | add(_cleat | move(${f( hb * 0.76)}, ${f(yAt(0.71))}, ${f(dz)}))
  | group("cockpit")
  | mat("chrome_steel", color=(0.94, 0.95, 0.97), metallic=0.96, roughness=0.08)

# Billet DTS Throttle Grip, Bow Shark-Eye Navigation Housings & Transom Tie-Down Eyes
dts_throttle_grip = (box(0.056, 0.038, 0.028) | bevel(all, 0.008) | rot(-24, 0, 0) | move(${f(hb * 0.77)}, ${f(consoleY + 0.28)}, ${f(dz + 0.16)}))
  | group("cockpit")
  | mat("hull_accent", color=(0.55, 0.36, 0.96), metallic=0.58, roughness=0.22)

bow_shark_nav_bezels = (box(0.032, 0.14, 0.028) | bevel(all, 0.007) | rot(0, 0, -21) | move(${f(-hb * 0.44)}, ${f(yAt(0.90))}, ${f(dz - 0.045)}))
  | add(box(0.032, 0.14, 0.028) | bevel(all, 0.007) | rot(0, 0, 21) | move(${f(hb * 0.44)}, ${f(yAt(0.90))}, ${f(dz - 0.045)}))
  | add(torus(0.026, 0.008, segs=24) | rot(90, 0, 0) | move(${f(-hb * 0.56)}, ${f(yAt(0.0) + 0.015)}, ${f(dz - 0.12)}))
  | add(torus(0.026, 0.008, segs=24) | rot(90, 0, 0) | move(${f( hb * 0.56)}, ${f(yAt(0.0) + 0.015)}, ${f(dz - 0.12)}))
  | group("hull")
  | mat("chrome_steel", color=(0.94, 0.95, 0.97), metallic=0.96, roughness=0.08)

${grabRailsExpr}

# Anatomical Race Bucket Seats with Dual Pass-Through Cutout Holes (Furos nos Bancos)
_seat_shell = box(0.46, 0.44, 0.10, at=(0, 0, 0.18)) | bevel(all, 0.022)
  | add(box(0.085, 0.42, 0.18, at=(-0.20, 0.01, 0.24)) | bevel(all, 0.018))
  | add(box(0.085, 0.42, 0.18, at=( 0.20, 0.01, 0.24)) | bevel(all, 0.018))
  | add(
      loft([
        (0.20, [(-0.22, 0.13), (0.22, 0.13), (0.23, 0.24), (-0.23, 0.24)]),
        (0.54, [(-0.20, 0.18), (0.20, 0.18), (0.21, 0.28), (-0.21, 0.28)]),
        (0.73, [(-0.14, 0.21), (0.14, 0.21), (0.15, 0.30), (-0.15, 0.30)])
      ])
      | cut(box(0.072, 0.28, 0.085, at=(-0.062, 0.24, 0.59)) | bevel(vertical, 0.012))
      | cut(box(0.072, 0.28, 0.085, at=( 0.062, 0.24, 0.59)) | bevel(vertical, 0.012))
      | cut(cyl(0.040, 0.28, axis=y, at=(0, 0.24, 0.43)))
    )
  | add(cyl(0.044, 0.14, segs=20, at=(0, 0.04, 0.09)))

${seatsExpr}

sonar_primary = box(0.25, 0.02, 0.14) | rot(-18, 0, 0) | move(${f(helmX)}, ${f(consoleY + 0.21)}, ${f(dz + 0.20)})
  | group("sonar_main")
  | mat("sonar_screen", color=(0.95, 0.95, 0.98), emissive=(0.55, 0.36, 0.96))

# 5. MODULAR CNC EVA FLOORING ZONES — COBERTURA INTEGRAL DE PROA, COCKPIT, POPA & ENVELOPADO 90°
# 5A. Zona PROA COMPLETA (100% da plataforma de proa contornando o casco até o bico + 4 tampas + pedal)
eva_bow_hatches = (
    box(${f(hb * 0.36 - 0.018)}, ${f(0.34 - 0.018)}, 0.008, at=(0, ${f(anchorY)}, ${f(dz + 0.009)}))
    | bevel(vertical, 0.014)
    | cut(cyl(0.042, 0.05, segs=24, at=(0, ${f(anchorY + 0.10)}, ${f(dz + 0.009)})))
  )
  | add(
      box(${f(hb * 0.27 - 0.018)}, ${f(rodLen - 0.018)}, 0.008, at=(${f(-rodX)}, ${f(rodY)}, ${f(dz + 0.009)}))
      | bevel(vertical, 0.014)
      | cut(cyl(0.042, 0.05, segs=24, at=(${f(-rodX + 0.06)}, ${f(rodY)}, ${f(dz + 0.009)})))
    )
  | add(
      box(${f(hb * 0.27 - 0.018)}, ${f(rodLen - 0.018)}, 0.008, at=(${f(rodX)}, ${f(rodY)}, ${f(dz + 0.009)}))
      | bevel(vertical, 0.014)
      | cut(cyl(0.042, 0.05, segs=24, at=(${f(rodX - 0.06)}, ${f(rodY)}, ${f(dz + 0.009)})))
    )
  | add(
      box(${f(hb * 0.50 - 0.018)}, ${f(bowCenterLen - 0.018)}, 0.008, at=(0, ${f(bowCenterY)}, ${f(dz + 0.009)}))
      | bevel(vertical, 0.014)
      | cut(cyl(0.042, 0.05, segs=24, at=(0, ${f(bowCenterY + bowCenterLen * 0.32)}, ${f(dz + 0.009)})))
    )
  | group("eva_bow_hatches")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

eva_bow_deck = (
    extrude2d([
      (${f(-hb * 0.08)}, ${f(yAt(0.975))}),
      (${f( hb * 0.08)}, ${f(yAt(0.975))}),
      (${f( hb * 0.25)}, ${f(yAt(0.95))}),
      (${f( hb * 0.63)}, ${f(yAt(0.84))}),
      (${f( hb * 0.89)}, ${f(yAt(0.68))}),
      (${f( hb * 0.92)}, ${f(ckFrontY - 0.012)}),
      (${f(-hb * 0.92)}, ${f(ckFrontY - 0.012)}),
      (${f(-hb * 0.89)}, ${f(yAt(0.68))}),
      (${f(-hb * 0.63)}, ${f(yAt(0.84))}),
      (${f(-hb * 0.25)}, ${f(yAt(0.95))})
    ], ${f(dz + 0.002)}, ${f(dz + 0.012)})
    | cut(box(${f(hb * 0.36 + 0.022)}, ${f(0.34 + 0.022)}, 0.08, at=(0, ${f(anchorY)}, ${f(dz + 0.007)})))
    | cut(box(${f(hb * 0.27 + 0.022)}, ${f(rodLen + 0.022)}, 0.08, at=(${f(-rodX)}, ${f(rodY)}, ${f(dz + 0.007)})))
    | cut(box(${f(hb * 0.27 + 0.022)}, ${f(rodLen + 0.022)}, 0.08, at=(${f( rodX)}, ${f(rodY)}, ${f(dz + 0.007)})))
    | cut(box(${f(hb * 0.50 + 0.022)}, ${f(bowCenterLen + 0.022)}, 0.08, at=(0, ${f(bowCenterY)}, ${f(dz + 0.007)})))
    | cut(box(0.295, 0.375, 0.08, at=(0, ${f(pedalY)}, ${f(dz + 0.007)})))
    | cut(cyl(0.104, 0.08, segs=28, at=(0, ${f(bowSocketY)}, ${f(dz + 0.007)})))
    | cut(box(0.056, 0.19, 0.08, at=(${f(-hb * 0.76)}, ${f(yAt(0.71))}, ${f(dz + 0.007)})))
    | cut(box(0.056, 0.19, 0.08, at=(${f( hb * 0.76)}, ${f(yAt(0.71))}, ${f(dz + 0.007)})))${extraBowSocketCut}${bowGrabRailCuts}
  )
  | add(box(0.23, 0.31, 0.008, at=(0, ${f(pedalY)}, ${f(dz - 0.045)})))
  | group("eva_bow")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

# 5B. Zona COCKPIT COMPLETA (Assoalho 100% parede-a-parede + degraus de proa, centro e popa)
eva_cockpit_floor = box(${f(ckWidth - 0.024)}, ${f(ckLen - 0.024)}, 0.010, at=(0, ${f(ckCenterY)}, 0.056))
  | cut(cyl(0.104, 0.06, segs=28, at=(0, ${f(ckCenterY + 0.06)}, 0.056)))
  | cut(cyl(0.052, 0.06, segs=20, at=(${f(helmX)}, ${f(frontSeatY + 0.04)}, 0.056)))
  | cut(cyl(0.052, 0.06, segs=20, at=(${f(-helmX)}, ${f(frontSeatY + 0.04)}, 0.056)))${rearSeatsPedestalCuts}
  | group("eva_cockpit")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

eva_cockpit_steps = ${frontStepEvaExpr}
  | add(box(${f(hb * 0.34)}, 0.20, 0.009, at=(0, ${f(ckBackY - 0.14)}, 0.185)) | bevel(vertical, 0.012))${betweenSeatsStepEvaAdd}
  | group("eva_cockpit")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

# 5C. Zona POPA COMPLETA (100% da plataforma de popa, asas laterais, plataformas de embarque, bacia e 3 tampas)
eva_stern_hatches = (
    box(${f(hb * 0.48 - 0.018)}, ${f(liveLen - 0.018)}, 0.008, at=(${f(-hb * 0.28)}, ${f(liveY)}, ${f(dz + 0.009)}))
    | bevel(vertical, 0.014)
    | cut(cyl(0.042, 0.05, segs=24, at=(${f(-hb * 0.28)}, ${f(liveY - liveLen * 0.32)}, ${f(dz + 0.009)})))
  )
  | add(
      box(${f(hb * 0.48 - 0.018)}, ${f(liveLen - 0.018)}, 0.008, at=(${f(hb * 0.28)}, ${f(liveY)}, ${f(dz + 0.009)}))
      | bevel(vertical, 0.014)
      | cut(cyl(0.042, 0.05, segs=24, at=(${f(hb * 0.28)}, ${f(liveY - liveLen * 0.32)}, ${f(dz + 0.009)})))
    )
  | add(
      box(${f(hb * 0.62 - 0.018)}, ${f(bilgeLen - 0.018)}, 0.008, at=(0, ${f(bilgeY)}, ${f(dz + 0.009)}))
      | bevel(vertical, 0.014)
      | cut(cyl(0.042, 0.05, segs=24, at=(0, ${f(bilgeY - bilgeLen * 0.28)}, ${f(dz + 0.009)})))
    )
  | group("eva_stern_hatches")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

eva_stern_deck = (
    extrude2d([
      (${f(-hb * 0.92)}, ${f(ckBackY + 0.012)}),
      (${f( hb * 0.92)}, ${f(ckBackY + 0.012)}),
      (${f( hb * 0.90)}, ${f(yAt(0.12))}),
      (${f( hb * 0.87)}, ${f(yAt(0.0) - 0.034)}),
      (${f(-hb * 0.87)}, ${f(yAt(0.0) - 0.034)}),
      (${f(-hb * 0.90)}, ${f(yAt(0.12))})
    ], ${f(dz + 0.002)}, ${f(dz + 0.012)})
    | cut(box(${f(hb * 0.48 + 0.022)}, ${f(liveLen + 0.022)}, 0.08, at=(${f(-hb * 0.28)}, ${f(liveY)}, ${f(dz + 0.007)})))
    | cut(box(${f(hb * 0.48 + 0.022)}, ${f(liveLen + 0.022)}, 0.08, at=(${f( hb * 0.28)}, ${f(liveY)}, ${f(dz + 0.007)})))
    | cut(box(${f(hb * 0.62 + 0.022)}, ${f(bilgeLen + 0.022)}, 0.08, at=(0, ${f(bilgeY)}, ${f(dz + 0.007)})))
    | cut(box(${f(hb * 0.94)}, ${f(swLen + 0.14)}, 0.10, at=(0, ${f(swY + 0.06)}, ${f(dz + 0.007)})))
    | cut(cyl(0.104, 0.08, segs=28, at=(0, ${f(sternSocketY)}, ${f(dz + 0.007)})))
    | cut(box(0.056, 0.19, 0.08, at=(${f(-hb * 0.81)}, ${f(yAt(0.08))}, ${f(dz + 0.007)})))
    | cut(box(0.056, 0.19, 0.08, at=(${f( hb * 0.81)}, ${f(yAt(0.08))}, ${f(dz + 0.007)})))
  )
  | add(box(${f(hb * 0.78)}, ${f(swLen - 0.06)}, 0.008, at=(0, ${f(swY)}, ${f(dz - 0.155)})) | bevel(vertical, 0.025))
  | group("eva_stern")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

# 5D. ENVELOPADO COMPLETO 90° (Paredes internas, anteparas verticais, cantoneiras 90° parede-piso e corrimões/bordas)
eva_wrapped_walls = box(0.012, ${f(ckLen - 0.02)}, ${f(dz - 0.055)}, at=(${f(-ckWidth * 0.5 + 0.008)}, ${f(ckCenterY)}, ${f(0.055 + (dz - 0.055) * 0.5)}))
  | add(box(0.012, ${f(ckLen - 0.02)}, ${f(dz - 0.055)}, at=(${f( ckWidth * 0.5 - 0.008)}, ${f(ckCenterY)}, ${f(0.055 + (dz - 0.055) * 0.5)})))
  | add(box(${f(ckWidth - 0.04)}, 0.012, ${f(dz - 0.055)}, at=(0, ${f(ckFrontY + 0.008)}, ${f(0.055 + (dz - 0.055) * 0.5)})))
  | add(box(${f(ckWidth - 0.04)}, 0.012, ${f(dz - 0.055)}, at=(0, ${f(ckBackY - 0.008)}, ${f(0.055 + (dz - 0.055) * 0.5)})))
  | group("eva_wrapped")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

eva_wrapped_corners_90 = (box(0.032, ${f(ckLen - 0.08)}, 0.032, at=(${f(-ckWidth * 0.5 + 0.020)}, ${f(ckCenterY)}, 0.072)) | bevel(all, 0.006))
  | add(box(0.032, ${f(ckLen - 0.08)}, 0.032, at=(${f( ckWidth * 0.5 - 0.020)}, ${f(ckCenterY)}, 0.072)) | bevel(all, 0.006))
  | add(
      box(${f(ckWidth - 0.10)}, 0.032, 0.032, at=(0, ${f(ckFrontY + 0.020)}, 0.072))
      | bevel(all, 0.006)
      | cut(box(${f(hb * 0.39)}, 0.12, 0.10, at=(${f(consoleMode === 'single' ? -hb * 0.32 : 0)}, ${f(ckFrontY + 0.020)}, 0.072)))
    )
  | add(
      box(${f(ckWidth - 0.10)}, 0.032, 0.032, at=(0, ${f(ckBackY - 0.020)}, 0.072))
      | bevel(all, 0.006)
      | cut(box(${f(hb * 0.40)}, 0.12, 0.10, at=(0, ${f(ckBackY - 0.020)}, 0.072)))
    )
  | group("eva_wrapped")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

_gunwale_eva_r = extrude2d([
  (${f(ckWidth * 0.5 + 0.008)}, ${f(ckFrontY - 0.004)}),
  (${f(hb * 0.92)}, ${f(ckFrontY - 0.004)}),
  (${f(hb * 0.955)}, ${f(yAt(0.46))}),
  (${f(hb * 0.945)}, ${f(yAt(0.33))}),
  (${f(hb * 0.92)}, ${f(ckBackY + 0.004)}),
  (${f(ckWidth * 0.5 + 0.008)}, ${f(ckBackY + 0.004)})
], ${f(dz + 0.002)}, ${f(dz + 0.011)})
_gunwale_eva_l = _gunwale_eva_r | mirror(x)

eva_wrapped_gunwales_rails = _gunwale_eva_l
  | add(_gunwale_eva_r)
  | add(box(0.024, ${f(ckLen - 0.14)}, 0.062, at=(${f(-ckWidth * 0.5 + 0.020)}, ${f(ckCenterY)}, ${f(dz - 0.042)})) | bevel(all, 0.008))
  | add(box(0.024, ${f(ckLen - 0.14)}, 0.062, at=(${f( ckWidth * 0.5 - 0.020)}, ${f(ckCenterY)}, ${f(dz - 0.042)})) | bevel(all, 0.008))
  | add(cyl(0.022, ${f(ckLen * 0.72)}, segs=18, axis=y, at=(${f(-hb * 0.90)}, ${f(ckCenterY)}, ${f(dz + 0.028)})))
  | add(cyl(0.022, ${f(ckLen * 0.72)}, segs=18, axis=y, at=(${f( hb * 0.90)}, ${f(ckCenterY)}, ${f(dz + 0.028)})))
  | group("eva_wrapped")
  | mat("eva_foam", color=(0.78, 0.53, 0.26), metallic=0.06, roughness=0.80)

sonar_extra = (box(0.23, 0.032, 0.14) | rot(-18, 0, -10) | move(${f(helmX + 0.16)}, ${f(consoleY + 0.18)}, ${f(dz + 0.26)}))
  | add(box(0.23, 0.032, 0.14) | rot(-18, 0, 0) | move(${f(consoleMode === 'single' ? helmX - 0.16 : -helmX)}, ${f(consoleY + 0.20)}, ${f(dz + 0.22)}))
  | group("sonar_extra")
  | mat("sonar_screen", color=(0.55, 0.36, 0.96), emissive=(0.48, 0.22, 0.92))

trolling_motor = (
    box(0.15, 1.12, 0.065, at=(0, 0, 0))
    | add(cyl(0.019, 1.22, axis=y, at=(0.02, -0.04, 0.055)))
    | add(box(0.19, 0.28, 0.09, at=(0.02, -0.58, 0.07)) | bevel(all, 0.018))
    | add(cyl(0.048, 0.26, axis=y, at=(0.02, 0.46, 0.065)))
    | rot(0, 0, -20)
    | move(${f(-hb * 0.34)}, ${f(yAt(0.83))}, ${f(dz + 0.045)})
  )
  | add(box(0.20, 0.28, 0.035, at=(0, ${f(pedalY)}, ${f(dz - 0.03)})))
  | group("trolling")
  | mat("anodized_black", color=(0.06, 0.06, 0.08), metallic=0.65, roughness=0.28)

audio_speakers = pipe(0.088, 0.064, 0.022, segs=24, axis=x, at=(${f(-ckWidth * 0.49)}, ${f(ckCenterY)}, 0.18))
  | add(pipe(0.088, 0.064, 0.022, segs=24, axis=x, at=(${f(ckWidth * 0.49)}, ${f(ckCenterY)}, 0.18)))
  | add(pipe(0.088, 0.064, 0.022, segs=24, axis=y, at=(${f(-hb * 0.46)}, ${f(ckBackY - 0.01)}, 0.18)))
  | add(pipe(0.088, 0.064, 0.022, segs=24, axis=y, at=(${f( hb * 0.46)}, ${f(ckBackY - 0.01)}, 0.18)))
  | group("audio")
  | mat("hull_accent", color=(0.55, 0.36, 0.96), emissive=(0.48, 0.22, 0.92))

led_bars = box(0.30, 0.03, 0.036, at=(${f(-hb * 0.48)}, ${f(yAt(0.0) + 0.01)}, -0.13))
  | add(box(0.30, 0.03, 0.036, at=(${f( hb * 0.48)}, ${f(yAt(0.0) + 0.01)}, -0.13)))
  | group("leds")
  | mat("led_glow", color=(0.66, 0.33, 0.97), emissive=(0.55, 0.36, 0.96))

# 6. TAPERED INTERNAL TIG-WELDED ALUMINUM SKELETON (CONTAINED STRICTLY INSIDE HULL!)
tig_skeleton = box(0.028, ${f(L * 0.62)}, 0.12, at=(${f(-hb * 0.32)}, ${f(yAt(0.34))}, ${f(-kd * 0.45)}))
  | add(box(0.028, ${f(L * 0.72)}, 0.13, at=(${f(-hb * 0.14)}, ${f(yAt(0.40))}, ${f(-kd * 0.55)})))
  | add(box(0.028, ${f(L * 0.72)}, 0.13, at=(${f( hb * 0.14)}, ${f(yAt(0.40))}, ${f(-kd * 0.55)})))
  | add(box(0.028, ${f(L * 0.62)}, 0.12, at=(${f( hb * 0.32)}, ${f(yAt(0.34))}, ${f(-kd * 0.45)})))
  | add(box(${f(hb * 1.18)}, 0.026, 0.11, at=(0, ${f(yAt(0.12))}, ${f(-kd * 0.44)})))
  | add(box(${f(hb * 1.24)}, 0.026, 0.11, at=(0, ${f(yAt(0.28))}, ${f(-kd * 0.44)})))
  | add(box(${f(hb * 1.24)}, 0.026, 0.11, at=(0, ${f(yAt(0.44))}, ${f(-kd * 0.42)})))
  | add(box(${f(hb * 1.06)}, 0.026, 0.10, at=(0, ${f(yAt(0.58))}, ${f(-kd * 0.36)})))
  | add(box(${f(hb * 0.72)}, 0.026, 0.09, at=(0, ${f(yAt(0.72))}, ${f(-kd * 0.28)})))
  | group("tig_skeleton")
  | mat("tig_aluminum", color=(0.88, 0.89, 0.92), metallic=0.92, roughness=0.18)

tig_tank = box(${f(hb * 0.64)}, ${f(L * 0.20)}, 0.15, at=(0, ${f(yAt(0.26))}, ${f(-kd * 0.24)}))
  | group("tig_skeleton")
  | mat("tank_violet", color=(0.48, 0.22, 0.92), emissive=(0.29, 0.05, 0.42))
`;
}

const FLEET_CONFIGS = [
  {
    id: 'falcus-z570',
    title: 'FURIUS FALCUS Z-570 (5.70m Performance Bass)',
    sternS: -2.62,
    bowS: 2.72,
    halfBeam: 1.01,
    keelDepth: 0.33,
    deckZ: 0.31,
    consoleMode: 'single',
    fourSeats: false,
    hasGrabRails: false,
    hasTrimTabs: false,
    hasSideIntakes: false,
    extraBowSocket: false,
  },
  {
    id: 'brabus-600',
    title: 'FURIUS BRABUS 600 (6.00m Torneio Pesado / Araguaia)',
    sternS: -2.75,
    bowS: 2.85,
    halfBeam: 1.09,
    keelDepth: 0.37,
    deckZ: 0.34,
    consoleMode: 'dual',
    fourSeats: false,
    hasGrabRails: true,
    hasTrimTabs: false,
    hasSideIntakes: false,
    extraBowSocket: true,
  },
  {
    id: 'makinus-630',
    title: 'FURIUS MAKINUS 630 (6.30m Lancha Multi-Missão Oficial)',
    sternS: -2.90,
    bowS: 3.00,
    halfBeam: 1.12,
    keelDepth: 0.36,
    deckZ: 0.33,
    consoleMode: 'dual',
    fourSeats: false,
    hasGrabRails: false,
    hasTrimTabs: false,
    hasSideIntakes: false,
    extraBowSocket: false,
  },
  {
    id: 'furius-v8',
    title: 'FURIUS V8 APEX 710 (7.10m Offshore Performance)',
    sternS: -3.15,
    bowS: 3.22,
    halfBeam: 1.18,
    keelDepth: 0.41,
    deckZ: 0.35,
    consoleMode: 'wrap',
    fourSeats: true,
    hasGrabRails: false,
    hasTrimTabs: true,
    hasSideIntakes: false,
    extraBowSocket: false,
  },
  {
    id: 'furius-gtr',
    title: 'FURIUS GT-R 750 (7.50m Flagship Aeroespacial)',
    sternS: -3.30,
    bowS: 3.40,
    halfBeam: 1.23,
    keelDepth: 0.43,
    deckZ: 0.36,
    consoleMode: 'fighter',
    fourSeats: true,
    hasGrabRails: false,
    hasTrimTabs: true,
    hasSideIntakes: true,
    extraBowSocket: false,
  },
];

// 1. Escrever todos os 5 arquivos .forma dos barcos
for (const cfg of FLEET_CONFIGS) {
  const formaPath = path.join(formaDir, `${cfg.id}.forma`);
  fs.writeFileSync(formaPath, generateBoatForma(cfg), 'utf8');
  console.log(`[forma] Generated ${cfg.id}.forma`);
}

// 2. Compilar todos os 9 modelos (.glb + .svg blueprint) com verificação --strict (WT=ok NM=0)
const ALL_MODELS = [
  ...FLEET_CONFIGS.map((c) => c.id),
  'mercury-engine',
  'mercury-prop',
  'furius-trailer',
  'furius-helm',
];

for (const name of ALL_MODELS) {
  const srcPath = path.join(formaDir, `${name}.forma`);
  const outGlb = path.join(modelsDir, `${name}.glb`);
  const outSvg = path.join(blueprintsDir, `${name}.svg`);
  const args = ['eval', '--strict', '--scene', '--out', outGlb, '--draw', outSvg];
  if (process.env.PREVIEW_DIR) {
    args.push('--size', '800', '--render', path.join(process.env.PREVIEW_DIR, `${name}_quad.png`));
  }
  args.push(srcPath);

  const stdout = execFileSync(process.execPath, [formaCliMjs, ...args], { encoding: 'utf8' });
  const firstLine = stdout.split('\n')[0];
  const sizeKb = (fs.statSync(outGlb).size / 1024).toFixed(1);
  console.log(`[forma-3d] ${name}.glb (${sizeKb} KB) -> ${firstLine}`);
}
