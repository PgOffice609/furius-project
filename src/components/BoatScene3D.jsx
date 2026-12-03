import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Maximize2, Minimize2 } from 'lucide-react';
import { HOTSPOTS_3D } from '../data/furiusData';
import { soundFX } from '../utils/soundEngine';

// ============================================================================
// GERADOR DE ENVIRONMENT MAP PROCEDURAL (PRETO OBSIDIANA, PRATA & VERMELHO)
// ============================================================================
function createProceduralEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#040406');

  const skyGeo = new THREE.SphereGeometry(40, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 deep = vec3(0.012, 0.012, 0.015);
        vec3 horizon = vec3(0.14, 0.14, 0.16);
        vec3 zenith = vec3(0.015, 0.015, 0.02);
        vec3 col = h > 0.0 ? mix(horizon, zenith, pow(h, 0.55)) : mix(horizon * 0.45, deep, pow(-h, 0.5));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  envScene.add(new THREE.Mesh(skyGeo, skyMat));

  const stripGeo = new THREE.PlaneGeometry(28, 2.4);
  const stripWhite = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const stripSilver = new THREE.MeshBasicMaterial({ color: 0xd4d4dc, side: THREE.DoubleSide });
  const stripCrimson = new THREE.MeshBasicMaterial({ color: 0xe10600, side: THREE.DoubleSide });

  const overhead = new THREE.Mesh(stripGeo, stripWhite);
  overhead.position.set(0, 14, 0);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  const rimLeft = new THREE.Mesh(stripGeo, stripSilver);
  rimLeft.position.set(-13, 6, 2);
  rimLeft.lookAt(0, 0, 0);
  envScene.add(rimLeft);

  const rimRight = new THREE.Mesh(stripGeo, stripCrimson);
  rimRight.position.set(13, 5, -3);
  rimRight.lookAt(0, 0, 0);
  envScene.add(rimRight);

  const target = pmrem.fromScene(envScene, 0.035);
  skyGeo.dispose();
  skyMat.dispose();
  stripGeo.dispose();
  stripWhite.dispose();
  stripSilver.dispose();
  stripCrimson.dispose();
  pmrem.dispose();

  return target.texture;
}

// ============================================================================
// TEXTURAS PROCEDURAIS EM CANVAS (PISO EVA CNC PRETO/VERMELHO & SONAR TÁTICO)
// ============================================================================
function createEvaDeckTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#121216';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#050507';
  ctx.lineWidth = 4;
  for (let x = 16; x < 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 12);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }

  ctx.strokeStyle = '#E10600';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 484);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 460, 460);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createSonarScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#060608';
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
  }
  for (let j = 0; j < 128; j += 24) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(256, j);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(0, 96);
  for (let x = 0; x <= 256; x += 8) {
    const y = 82 + Math.sin(x * 0.06) * 16 + Math.cos(x * 0.15) * 6;
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#E10600';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#E10600';
  ctx.fillRect(12, 12, 72, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('88.0 KN', 18, 25);
  ctx.fillStyle = '#D4D4DC';
  ctx.fillText('SONAR PRO', 162, 24);

  return new THREE.CanvasTexture(canvas);
}

// ============================================================================
// GEOMETRIA CAD LOFTED DO CASCO STEPPED-V (ALUMÍNIO NAVAL 5052-H34)
// ============================================================================
function createSteppedHullGeometry() {
  const stations = 48;
  const halfLength = 2.75;
  const positions = [];
  const uvs = [];
  const indices = [];
  const ptsPerRing = 13;

  for (let i = 0; i <= stations; i++) {
    const t = i / stations;
    const z = -halfLength + t * (halfLength * 2);

    let halfBeam;
    if (t < 0.62) {
      halfBeam = 0.96 + Math.sin((t / 0.62) * Math.PI * 0.5) * 0.1;
    } else {
      const u = (t - 0.62) / 0.38;
      halfBeam = 1.06 * Math.pow(Math.max(0.015, 1 - Math.pow(u, 1.55)), 0.82);
    }

    let stepLift = 0;
    if (t > 0.28) stepLift += 0.032;
    if (t > 0.54) stepLift += 0.032;

    const bowRise = t > 0.68 ? Math.pow((t - 0.68) / 0.32, 1.85) * 0.52 : 0;
    const keelY = -0.36 + stepLift + bowRise;
    const gunwaleY = 0.28 + Math.pow(t, 1.7) * 0.16;
    const chineY = keelY + 0.15 + (1 - t) * 0.04;
    const chineW = halfBeam * 0.84;
    const strakeW = halfBeam * 0.44;
    const strakeY = (keelY + chineY) * 0.5 - 0.015;
    const coamingW = Math.max(0.01, halfBeam * 0.86);

    const ring = [
      [-coamingW, gunwaleY - 0.02, z],
      [-halfBeam, gunwaleY, z],
      [-halfBeam * 0.96, chineY + 0.16, z],
      [-chineW, chineY, z],
      [-strakeW, strakeY, z],
      [-0.04 * (1 - t * 0.8), keelY + 0.01, z],
      [0, keelY, z],
      [0.04 * (1 - t * 0.8), keelY + 0.01, z],
      [strakeW, strakeY, z],
      [chineW, chineY, z],
      [halfBeam * 0.96, chineY + 0.16, z],
      [halfBeam, gunwaleY, z],
      [coamingW, gunwaleY - 0.02, z],
    ];

    for (let j = 0; j < ptsPerRing; j++) {
      positions.push(ring[j][0], ring[j][1], ring[j][2]);
      uvs.push(j / (ptsPerRing - 1), t);
    }
  }

  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < ptsPerRing - 1; j++) {
      const a = i * ptsPerRing + j;
      const b = (i + 1) * ptsPerRing + j;
      const c = (i + 1) * ptsPerRing + (j + 1);
      const d = i * ptsPerRing + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const transomCenterIdx = positions.length / 3;
  positions.push(0, 0.05, -halfLength);
  uvs.push(0.5, 0);
  for (let j = 0; j < ptsPerRing - 1; j++) {
    indices.push(transomCenterIdx, j + 1, j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const CAMERA_PRESETS = {
  hero:    { pos: [5.05, 2.1,  4.55], target: [0, 0.16, 0.05] },
  quarter: { pos: [4.85, 2.15, 4.25], target: [0, 0.18, 0] },
  profile: { pos: [5.85, 1.05, 0.1],  target: [0, 0.12, 0] },
  bow:     { pos: [2.65, 1.45, 4.65], target: [0, 0.3, 1.35] },
  cockpit: { pos: [1.65, 1.7,  1.25], target: [0, 0.48, -0.35] },
  motor:   { pos: [2.55, 1.3,  -4.65],target: [0, 0.45, -2.75] },
  top:     { pos: [0.05, 6.6,  0.6],  target: [0, 0, 0] },
  xray:    { pos: [4.65, 2.55, 3.35], target: [0, 0.05, 0] },
};

// ============================================================================
// COMPONENTE PRINCIPAL: BOAT SCENE 3D WEBGL (EDIÇÃO BLACK, SILVER & RED)
// ============================================================================
export default function BoatScene3D({
  model,
  hullColor,
  motor,
  selectedAccs = ['eva', 'sonar', 'led'],
  cameraPreset = 'quarter',
  envMode = 'ocean',
  throttle = 28,
  showHotspots = true,
  activeHotspotId = null,
  onSelectHotspot,
  allowWheelZoom = false,
  enableFullscreenToggle = true,
  className = '',
}) {
  const wrapperRef = useRef(null);
  const mountRef = useRef(null);
  const hotspotRefs = useRef({});
  const [touchInteractive, setTouchInteractive] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stateRef = useRef({
    model,
    hullColor,
    motor,
    selectedAccs,
    cameraPreset,
    envMode,
    throttle,
    showHotspots,
  });

  useEffect(() => {
    stateRef.current = {
      model,
      hullColor,
      motor,
      selectedAccs,
      cameraPreset,
      envMode,
      throttle,
      showHotspots,
    };
  }, [model, hullColor, motor, selectedAccs, cameraPreset, envMode, throttle, showHotspots]);

  useEffect(() => {
    const checkMobile = () => setIsMobileViewport(window.innerWidth < 768);
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    checkMobile();
    window.addEventListener('resize', checkMobile);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('resize', checkMobile);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  const toggleFullscreen = () => {
    soundFX.playWhoosh();
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const sceneRefs = useRef(null);
  const orbitRef = useRef({
    isDragging: false,
    lastX: 0,
    lastY: 0,
    thetaOffset: 0,
    phiOffset: 0,
    radiusScale: 1,
  });

  useEffect(() => {
    orbitRef.current.thetaOffset = 0;
    orbitRef.current.phiOffset = 0;
    orbitRef.current.radiusScale = 1;
  }, [cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#030304', 0.042);

    const envMap = createProceduralEnvMap(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 120);
    camera.position.set(4.85, 2.15, 4.25);
    const currentLookAt = new THREE.Vector3(0, 0.18, 0);

    // Iluminação Dramática Monocromática & Vermelho Furius
    const ambient = new THREE.AmbientLight('#D4D4DC', 0.62);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.55);
    keyLight.position.set(6, 9, 5);
    scene.add(keyLight);

    const silverRim = new THREE.DirectionalLight('#E4E4E7', 1.5);
    silverRim.position.set(-7, 4, -4);
    scene.add(silverRim);

    const crimsonRim = new THREE.PointLight('#E10600', 2.9, 15);
    crimsonRim.position.set(3.5, 1.6, -3.5);
    scene.add(crimsonRim);

    // Superfície Oceânica Custom GLSL Shader (Obsidiana Líquida + Espuma Branca + Brilho Carmesim)
    const oceanGeo = new THREE.PlaneGeometry(65, 65, 128, 128);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uThrottle: { value: 0.28 },
        uGlowColor: { value: new THREE.Color('#E10600') },
        uGlowStrength: { value: 1.0 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uThrottle;
        varying vec3 vPos;
        varying float vWave;

        void main() {
          vec3 p = position;
          float speed = 1.2 + uThrottle * 6.2;
          float w1 = sin(p.x * 1.35 + uTime * 1.4) * cos(p.z * 1.1 - uTime * speed) * 0.055;
          float w2 = sin(p.x * 3.1 - uTime * 2.1 + p.z * 2.4) * 0.022;

          float wakeZone = smoothstep(-2.1, -3.2, p.z);
          float spread = max(0.35, (-p.z - 2.0) * 0.42);
          float wakeProfile = exp(-pow(abs(p.x) - spread * 0.55, 2.0) / (0.18 + spread * 0.15));
          float wakeTurb = sin(p.z * 7.0 - uTime * (4.5 + uThrottle * 15.0)) * 0.048 * uThrottle;

          p.y += w1 + w2 + wakeZone * wakeProfile * wakeTurb;
          vWave = w1 + w2 + wakeZone * wakeProfile * (0.35 + uThrottle * 0.9);
          vPos = p;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uThrottle;
        uniform vec3 uGlowColor;
        uniform float uGlowStrength;
        varying vec3 vPos;
        varying float vWave;

        void main() {
          float dist = length(vPos.xz);
          float fade = 1.0 - smoothstep(10.0, 30.0, dist);

          vec3 deepCol = vec3(0.015, 0.015, 0.018);
          vec3 crestCol = vec3(0.22, 0.22, 0.25);
          vec3 foamCol = vec3(0.96, 0.96, 0.98);

          float crest = smoothstep(0.01, 0.09, vWave);
          vec3 col = mix(deepCol, crestCol, crest * 0.68);

          // Espuma branca pura na esteira da hélice
          float sternDist = smoothstep(-2.2, -14.0, vPos.z);
          float wakeFoam = smoothstep(0.22, 0.68, vWave) * (0.28 + uThrottle * 1.0) * (1.0 - sternDist * 0.65);
          col = mix(col, foamCol, clamp(wakeFoam, 0.0, 0.88));

          // Luz subaquática Crimson-Glow na popa
          float ledPool = exp(-length(vPos.xz - vec2(0.0, -3.1)) * 0.82) * uGlowStrength;
          col += uGlowColor * ledPool * 0.68;

          // Grade tática sutil em prata/vermelho sobre a água
          float gx = abs(fract(vPos.x * 0.5 - 0.5) - 0.5) / fwidth(vPos.x * 0.5);
          float gz = abs(fract(vPos.z * 0.5 - 0.5) - 0.5) / fwidth(vPos.z * 0.5);
          float grid = 1.0 - min(min(gx, gz), 1.0);
          col += vec3(0.85, 0.1, 0.08) * grid * 0.065 * fade;

          gl_FragColor = vec4(col, fade * 0.96);
        }
      `,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.y = -0.22;
    scene.add(oceanMesh);

    // Piso Showroom Carbono Preto & Anel Laser Vermelho
    const showroomGroup = new THREE.Group();
    const floorDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.6, 0.08, 64),
      new THREE.MeshStandardMaterial({
        color: '#08080A',
        metalness: 0.78,
        roughness: 0.2,
      })
    );
    floorDisk.position.y = -0.62;
    showroomGroup.add(floorDisk);

    const ringGlow = new THREE.Mesh(
      new THREE.RingGeometry(4.15, 4.22, 96),
      new THREE.MeshBasicMaterial({ color: '#E10600', side: THREE.DoubleSide })
    );
    ringGlow.rotation.x = -Math.PI / 2;
    ringGlow.position.y = -0.57;
    showroomGroup.add(ringGlow);

    const gridHelper = new THREE.GridHelper(24, 24, '#E10600', '#1C1C22');
    gridHelper.position.y = -0.575;
    showroomGroup.add(gridHelper);
    showroomGroup.visible = false;
    scene.add(showroomGroup);

    // ========================================================================
    // MONTAGEM DA EMBARCAÇÃO FURIUS 3D
    // ========================================================================
    const boatRoot = new THREE.Group();
    scene.add(boatRoot);

    const hullScaleGroup = new THREE.Group();
    boatRoot.add(hullScaleGroup);

    const hullGeo = createSteppedHullGeometry();
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: '#0D0D10',
      metalness: 0.65,
      roughness: 0.28,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
    });
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    hullScaleGroup.add(hullMesh);

    // Wireframe Branco/Prata CAD (Modo Raio-X)
    const hullWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(hullGeo),
      new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.24 })
    );
    hullWire.visible = false;
    hullScaleGroup.add(hullWire);

    const accentMat = new THREE.MeshStandardMaterial({
      color: '#E10600',
      emissive: '#E10600',
      emissiveIntensity: 0.28,
      metalness: 0.5,
      roughness: 0.22,
    });
    [-1, 1].forEach((side) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.045, 4.15), accentMat);
      stripe.position.set(side * 0.985, 0.22, -0.25);
      stripe.rotation.y = side * -0.045;
      hullScaleGroup.add(stripe);
    });

    // Esqueleto Interno Solda TIG (Prata Titânio + Tanque Vermelho Carmesim)
    const skeletonGroup = new THREE.Group();
    const tigMat = new THREE.MeshStandardMaterial({
      color: '#E4E4E7',
      emissive: '#52525B',
      emissiveIntensity: 0.45,
      metalness: 0.9,
      roughness: 0.18,
    });
    [-0.52, -0.22, 0.22, 0.52].forEach((lx) => {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, 4.4), tigMat);
      stringer.position.set(lx, -0.14, -0.15);
      skeletonGroup.add(stringer);
    });
    for (let rz = -2.2; rz <= 1.8; rz += 0.5) {
      const w = rz > 0.8 ? 1.35 - (rz - 0.8) * 0.55 : 1.62;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.03), tigMat);
      rib.position.set(0, -0.12, rz);
      skeletonGroup.add(rib);
    }
    const tankMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.19, 1.35),
      new THREE.MeshStandardMaterial({
        color: '#E10600',
        emissive: '#E10600',
        emissiveIntensity: 0.42,
        metalness: 0.7,
        roughness: 0.25,
      })
    );
    tankMesh.position.set(0, -0.06, -0.85);
    skeletonGroup.add(tankMesh);
    skeletonGroup.visible = false;
    hullScaleGroup.add(skeletonGroup);

    // Convés Estrutural
    const deckGroup = new THREE.Group();
    hullScaleGroup.add(deckGroup);

    const deckMetalMat = new THREE.MeshStandardMaterial({
      color: '#16161B',
      metalness: 0.65,
      roughness: 0.4,
    });

    const bowShape = new THREE.Shape();
    bowShape.moveTo(-0.88, 0.25);
    bowShape.lineTo(0.88, 0.25);
    bowShape.lineTo(0.56, 1.75);
    bowShape.lineTo(0, 2.52);
    bowShape.lineTo(-0.56, 1.75);
    bowShape.closePath();

    const bowDeckGeo = new THREE.ExtrudeGeometry(bowShape, { depth: 0.06, bevelEnabled: false });
    bowDeckGeo.rotateX(-Math.PI / 2);
    bowDeckGeo.scale(1, 1, -1);
    bowDeckGeo.computeVertexNormals();
    const bowDeck = new THREE.Mesh(bowDeckGeo, deckMetalMat);
    bowDeck.position.set(0, 0.21, 0);
    deckGroup.add(bowDeck);

    const cockpitFloor = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.05, 1.48), deckMetalMat);
    cockpitFloor.position.set(0, 0.02, -0.5);
    deckGroup.add(cockpitFloor);

    const aftDeck = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.24, 1.32), deckMetalMat);
    aftDeck.position.set(0, 0.11, -1.9);
    deckGroup.add(aftDeck);

    const chromeMat = new THREE.MeshStandardMaterial({ color: '#FAFAFA', metalness: 0.96, roughness: 0.08 });
    [
      [-0.86, 0.34, -2.35],
      [0.86, 0.34, -2.35],
      [-0.72, 0.39, 1.35],
      [0.72, 0.39, 1.35],
    ].forEach(([cx, cy, cz]) => {
      const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.16), chromeMat);
      cleat.position.set(cx, cy, cz);
      deckGroup.add(cleat);
    });

    // Piso EVA CNC Preto/Vermelho
    const evaGroup = new THREE.Group();
    const evaTex = createEvaDeckTexture();
    const evaMat = new THREE.MeshStandardMaterial({
      map: evaTex,
      roughness: 0.72,
      metalness: 0.1,
    });
    const bowEva = new THREE.Mesh(bowDeckGeo.clone(), evaMat);
    bowEva.scale.set(0.94, 0.25, 0.95);
    bowEva.position.set(0, 0.265, 0.04);
    evaGroup.add(bowEva);

    const aftEva = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.018, 1.2), evaMat);
    aftEva.position.set(0, 0.24, -1.9);
    evaGroup.add(aftEva);

    const floorEva = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.018, 1.36), evaMat);
    floorEva.position.set(0, 0.055, -0.5);
    evaGroup.add(floorEva);
    deckGroup.add(evaGroup);

    // Consoles & Bancos Concha
    const consolesGroup = new THREE.Group();
    deckGroup.add(consolesGroup);

    const carbonConsoleMat = new THREE.MeshPhysicalMaterial({
      color: '#0C0C0F',
      metalness: 0.55,
      roughness: 0.26,
      clearcoat: 0.85,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#0A0A0E',
      metalness: 0.18,
      roughness: 0.05,
      transparent: true,
      opacity: 0.68,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
    });
    const sonarTex = createSonarScreenTexture();
    const screenMat = new THREE.MeshStandardMaterial({
      map: sonarTex,
      emissive: '#FFFFFF',
      emissiveMap: sonarTex,
      emissiveIntensity: 0.95,
      roughness: 0.15,
    });

    const helmPod = new THREE.Group();
    const helmBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.62), carbonConsoleMat);
    helmBody.position.set(0.46, 0.34, -0.05);
    helmPod.add(helmBody);

    const helmShield = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.28, 0.04), glassMat);
    helmShield.position.set(0.46, 0.64, 0.14);
    helmShield.rotation.x = -0.58;
    helmPod.add(helmShield);

    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 12, 24), chromeMat);
    wheel.position.set(0.46, 0.46, -0.37);
    wheel.rotation.x = -0.35;
    helmPod.add(wheel);

    const mainScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.15), screenMat);
    mainScreen.position.set(0.46, 0.55, -0.355);
    mainScreen.rotation.x = -0.22;
    helmPod.add(mainScreen);
    consolesGroup.add(helmPod);

    const portConsolePod = new THREE.Group();
    const portBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.62), carbonConsoleMat);
    portBody.position.set(-0.46, 0.34, -0.05);
    portConsolePod.add(portBody);

    const portShield = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.28, 0.04), glassMat);
    portShield.position.set(-0.46, 0.64, 0.14);
    portShield.rotation.x = -0.58;
    portConsolePod.add(portShield);
    consolesGroup.add(portConsolePod);

    const offshoreBridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 0.04), glassMat);
    offshoreBridge.position.set(0, 0.63, 0.14);
    offshoreBridge.rotation.x = -0.58;
    consolesGroup.add(offshoreBridge);

    const seatBaseMat = new THREE.MeshStandardMaterial({ color: '#101014', roughness: 0.55, metalness: 0.2 });
    [-0.46, 0.46].forEach((sx) => {
      const seat = new THREE.Group();
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.46), seatBaseMat);
      cushion.position.set(sx, 0.18, -0.78);
      seat.add(cushion);

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.11), seatBaseMat);
      backrest.position.set(sx, 0.44, -0.98);
      backrest.rotation.x = -0.14;
      seat.add(backrest);

      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.12), accentMat);
      bolster.position.set(sx, 0.66, -1.01);
      seat.add(bolster);
      consolesGroup.add(seat);
    });

    // Opcionais 3D
    const sonarUpgradeGroup = new THREE.Group();
    const secondScreenPod = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.16, 0.03), carbonConsoleMat);
    secondScreenPod.position.set(0.7, 0.58, -0.33);
    secondScreenPod.rotation.x = -0.2;
    sonarUpgradeGroup.add(secondScreenPod);
    const pilotExtraScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.14), screenMat);
    pilotExtraScreen.position.set(0.7, 0.58, -0.35);
    pilotExtraScreen.rotation.x = -0.2;
    sonarUpgradeGroup.add(pilotExtraScreen);
    deckGroup.add(sonarUpgradeGroup);

    const trollingGroup = new THREE.Group();
    const trollShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.28, 12), carbonConsoleMat);
    trollShaft.rotation.x = Math.PI / 2;
    trollShaft.rotation.z = -0.18;
    trollShaft.position.set(-0.32, 0.36, 1.92);
    trollingGroup.add(trollShaft);
    const trollHead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.28), accentMat);
    trollHead.position.set(-0.22, 0.39, 2.48);
    trollingGroup.add(trollHead);
    deckGroup.add(trollingGroup);

    const audioGroup = new THREE.Group();
    [-0.78, 0.78].forEach((ax) => {
      const spkRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.012, 10, 24),
        new THREE.MeshBasicMaterial({ color: '#E10600' })
      );
      spkRing.rotation.y = Math.PI / 2;
      spkRing.position.set(ax, 0.2, -0.58);
      audioGroup.add(spkRing);
    });
    deckGroup.add(audioGroup);

    const ledGroup = new THREE.Group();
    const ledBarMat = new THREE.MeshBasicMaterial({ color: '#FF1E1E' });
    [-0.52, 0.52].forEach((lx) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.03), ledBarMat);
      bar.position.set(lx, -0.16, -2.77);
      ledGroup.add(bar);
    });
    const sternGlowLight = new THREE.PointLight('#E10600', 2.8, 5.8);
    sternGlowLight.position.set(0, -0.15, -3.15);
    ledGroup.add(sternGlowLight);
    hullScaleGroup.add(ledGroup);

    // Carreta Black Edition
    const trailerGroup = new THREE.Group();
    const galvMat = new THREE.MeshStandardMaterial({ color: '#27272E', metalness: 0.85, roughness: 0.26 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#0A0A0D', roughness: 0.88 });
    [-0.95, 0.95].forEach((tx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 5.4), galvMat);
      rail.position.set(tx, -0.38, 0.1);
      trailerGroup.add(rail);

      [-1.15, -1.72].forEach((tz) => {
        const wheelTire = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 24), tireMat);
        wheelTire.rotation.z = Math.PI / 2;
        wheelTire.position.set(tx + (tx > 0 ? 0.12 : -0.12), -0.34, tz);
        trailerGroup.add(wheelTire);

        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.17, 16), chromeMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.copy(wheelTire.position);
        trailerGroup.add(rim);
      });
    });
    trailerGroup.visible = false;
    boatRoot.add(trailerGroup);

    // Motor Oficial MERCURY Racing
    const motorGroup = new THREE.Group();
    motorGroup.position.set(0, 0.15, -2.82);
    hullScaleGroup.add(motorGroup);

    const jackPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.22), chromeMat);
    jackPlate.position.set(0, 0.08, 0.05);
    motorGroup.add(jackPlate);

    const mercuryBlackMat = new THREE.MeshPhysicalMaterial({
      color: '#070709',
      metalness: 0.68,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const motorAccentMat = new THREE.MeshStandardMaterial({
      color: '#E10600',
      emissive: '#E10600',
      emissiveIntensity: 0.4,
      metalness: 0.5,
      roughness: 0.2,
    });

    const cowlMain = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.64, 0.62), mercuryBlackMat);
    cowlMain.position.set(0, 0.52, -0.18);
    cowlMain.rotation.x = 0.08;
    motorGroup.add(cowlMain);

    const cowlTop = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.54), mercuryBlackMat);
    cowlTop.position.set(0, 0.86, -0.16);
    cowlTop.rotation.x = -0.12;
    motorGroup.add(cowlTop);

    const dorsalSlash = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.44), motorAccentMat);
    dorsalSlash.position.set(0, 0.72, -0.2);
    dorsalSlash.rotation.x = 0.18;
    motorGroup.add(dorsalSlash);

    const midSec = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.32), mercuryBlackMat);
    midSec.position.set(0, -0.05, -0.18);
    midSec.rotation.x = 0.08;
    motorGroup.add(midSec);

    const torpedo = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.54, 18), chromeMat);
    torpedo.rotation.x = Math.PI / 2;
    torpedo.position.set(0, -0.4, -0.22);
    motorGroup.add(torpedo);

    const skeg = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.22, 0.22), chromeMat);
    skeg.position.set(0, -0.52, -0.24);
    motorGroup.add(skeg);

    const propellerGroup = new THREE.Group();
    propellerGroup.position.set(0, -0.4, -0.51);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.08), chromeMat);
      const angle = (b * Math.PI * 2) / 3;
      blade.position.set(Math.cos(angle) * 0.09, Math.sin(angle) * 0.09, 0);
      blade.rotation.z = angle;
      blade.rotation.y = 0.52;
      propellerGroup.add(blade);
    }
    motorGroup.add(propellerGroup);

    // Spray Hidrodinâmico Branco Puro
    const sprayCount = 260;
    const sprayPositions = new Float32Array(sprayCount * 3);
    const sprayVels = [];
    for (let i = 0; i < sprayCount; i++) {
      sprayPositions[i * 3] = (Math.random() - 0.5) * 1.8;
      sprayPositions[i * 3 + 1] = -0.2;
      sprayPositions[i * 3 + 2] = -2.5 - Math.random() * 5;
      sprayVels.push({
        vx: (Math.random() - 0.5) * 1.4,
        vy: 0.4 + Math.random() * 1.15,
        vz: -3.5 - Math.random() * 6.0,
        side: i % 2 === 0 ? 1 : -1,
      });
    }
    const sprayGeo = new THREE.BufferGeometry();
    sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPositions, 3));
    const sprayMat = new THREE.PointsMaterial({
      color: '#FFFFFF',
      size: 0.075,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprayPoints = new THREE.Points(sprayGeo, sprayMat);
    scene.add(sprayPoints);

    sceneRefs.current = {
      hullScaleGroup,
      hullMat,
      hullWire,
      skeletonGroup,
      accentMat,
      evaGroup,
      portConsolePod,
      offshoreBridge,
      sonarUpgradeGroup,
      trollingGroup,
      audioGroup,
      ledGroup,
      trailerGroup,
      motorGroup,
      motorAccentMat,
      oceanMesh,
      oceanMat,
      showroomGroup,
    };

    const dom = renderer.domElement;

    const onPointerDown = (e) => {
      if (e.pointerType === 'touch' && !dom.dataset.touchActive) return;
      orbitRef.current.isDragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e) => {
      if (!orbitRef.current.isDragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;

      orbitRef.current.thetaOffset -= dx * 0.0065;
      orbitRef.current.phiOffset = Math.max(-0.42, Math.min(0.58, orbitRef.current.phiOffset + dy * 0.005));
    };

    const onPointerUp = () => {
      orbitRef.current.isDragging = false;
    };

    const onWheel = (e) => {
      if (!allowWheelZoom && !document.fullscreenElement) return;
      e.preventDefault();
      orbitRef.current.radiusScale = Math.max(
        0.62,
        Math.min(1.55, orbitRef.current.radiusScale + e.deltaY * 0.0008)
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    const tempVec = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const offsetSpherical = new THREE.Spherical();
    let rafId;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      const thr = Math.max(0, Math.min(100, st.throttle)) / 100;
      const hasMotor = st.motor?.id !== 'none';
      const activeThrottle = hasMotor ? thr : 0;

      const prof = st.model?.hullProfile || { lengthScale: 1, beamScale: 1, consoleStyle: 'dual' };
      hullScaleGroup.scale.x = THREE.MathUtils.lerp(hullScaleGroup.scale.x, prof.beamScale, 0.08);
      hullScaleGroup.scale.z = THREE.MathUtils.lerp(hullScaleGroup.scale.z, prof.lengthScale, 0.08);

      // Efeito Speed-Warp Radical: FOV abre suavemente em alta velocidade!
      const targetFov = 39 + activeThrottle * 9.5;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.08);
        camera.updateProjectionMatrix();
      }

      if (st.envMode === 'ocean') {
        const heave = Math.sin(elapsed * (1.8 + activeThrottle * 5.8)) * (0.025 + activeThrottle * 0.016);
        const roll = Math.cos(elapsed * 1.35) * (0.028 * (1 - activeThrottle * 0.55));
        const planingPitch = -Math.sin(Math.min(1, activeThrottle * 1.25) * Math.PI * 0.65) * 0.078;
        boatRoot.position.y = THREE.MathUtils.lerp(boatRoot.position.y, heave + activeThrottle * 0.095, 0.1);
        boatRoot.rotation.z = THREE.MathUtils.lerp(boatRoot.rotation.z, roll, 0.1);
        boatRoot.rotation.x = THREE.MathUtils.lerp(boatRoot.rotation.x, planingPitch, 0.08);
      } else {
        boatRoot.position.y = THREE.MathUtils.lerp(boatRoot.position.y, 0.05, 0.1);
        boatRoot.rotation.z = THREE.MathUtils.lerp(boatRoot.rotation.z, 0, 0.1);
        boatRoot.rotation.x = THREE.MathUtils.lerp(boatRoot.rotation.x, 0, 0.1);
      }

      propellerGroup.rotation.z += dt * (2.5 + activeThrottle * 45.0) * (hasMotor ? 1 : 0);

      oceanMat.uniforms.uTime.value = elapsed;
      oceanMat.uniforms.uThrottle.value = THREE.MathUtils.lerp(
        oceanMat.uniforms.uThrottle.value,
        activeThrottle,
        0.08
      );
      oceanMat.uniforms.uGlowStrength.value = st.selectedAccs.includes('led') ? 1.35 : 0.0;

      const showSpray = st.envMode === 'ocean' && activeThrottle > 0.08;
      sprayPoints.visible = showSpray;
      if (showSpray) {
        sprayMat.opacity = Math.min(0.82, activeThrottle * 0.9);
        const posArr = sprayGeo.attributes.position.array;
        for (let i = 0; i < sprayCount; i++) {
          const idx = i * 3;
          const v = sprayVels[i];
          posArr[idx] += v.vx * dt * (0.5 + activeThrottle);
          posArr[idx + 1] += v.vy * dt * activeThrottle - 1.9 * dt;
          posArr[idx + 2] += v.vz * dt * (0.4 + activeThrottle * 1.9);

          if (posArr[idx + 1] < -0.25 || posArr[idx + 2] < -11) {
            if (i % 3 === 0) {
              posArr[idx] = (Math.random() - 0.5) * 0.35;
              posArr[idx + 1] = -0.18;
              posArr[idx + 2] = -2.85 * prof.lengthScale;
            } else {
              posArr[idx] = v.side * (0.88 * prof.beamScale);
              posArr[idx + 1] = -0.16;
              posArr[idx + 2] = (Math.random() - 0.3) * 1.5;
            }
          }
        }
        sprayGeo.attributes.position.needsUpdate = true;
      }

      const preset = CAMERA_PRESETS[st.cameraPreset] || CAMERA_PRESETS.quarter;
      desiredTarget.set(preset.target[0], preset.target[1], preset.target[2]);

      tempVec.set(
        preset.pos[0] - preset.target[0],
        preset.pos[1] - preset.target[1],
        preset.pos[2] - preset.target[2]
      );
      offsetSpherical.setFromVector3(tempVec);
      offsetSpherical.theta += orbitRef.current.thetaOffset;
      offsetSpherical.phi = Math.max(0.2, Math.min(1.48, offsetSpherical.phi + orbitRef.current.phiOffset));
      offsetSpherical.radius *= orbitRef.current.radiusScale;

      desiredCamPos.setFromSpherical(offsetSpherical).add(desiredTarget);

      // Micro-vibração de adrenalina acima de 75% de aceleração
      if (st.envMode === 'ocean' && activeThrottle > 0.75) {
        const shake = (activeThrottle - 0.75) * 0.032;
        desiredCamPos.x += Math.sin(elapsed * 48) * shake;
        desiredCamPos.y += Math.cos(elapsed * 54) * shake;
      }

      camera.position.lerp(desiredCamPos, 0.085);
      currentLookAt.lerp(desiredTarget, 0.1);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);

      if (st.showHotspots) {
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        for (const hs of HOTSPOTS_3D) {
          const el = hotspotRefs.current[hs.id];
          if (!el) continue;
          tempVec.set(
            hs.pos[0] * prof.beamScale,
            hs.pos[1] + boatRoot.position.y,
            hs.pos[2] * prof.lengthScale
          );
          tempVec.project(camera);
          const inFront = tempVec.z < 1;
          const rawX = (tempVec.x * 0.5 + 0.5) * cw;
          const rawY = (-tempVec.y * 0.5 + 0.5) * ch;
          const padX = cw < 640 ? 28 : 138;
          const sx = Math.max(padX, Math.min(cw - padX, rawX));
          const sy = Math.max(58, Math.min(ch - 68, rawY));
          el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
          el.style.opacity = inFront ? '1' : '0';
          el.style.pointerEvents = inFront ? 'auto' : 'none';
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      if (container.contains(dom)) container.removeChild(dom);
      envMap.dispose();
      evaTex.dispose();
      sonarTex.dispose();
      hullGeo.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      sprayGeo.dispose();
      sprayMat.dispose();
      renderer.dispose();
    };
  }, [allowWheelZoom]);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    const isXray = envMode === 'xray';
    const isOcean = envMode === 'ocean';
    const isShowroom = envMode === 'showroom';

    if (hullColor) {
      refs.hullMat.color.set(isXray ? '#1C1C22' : hullColor.hex);
      refs.hullMat.metalness = isXray ? 0.25 : hullColor.metalness;
      refs.hullMat.roughness = isXray ? 0.18 : hullColor.roughness;
      refs.hullMat.clearcoat = hullColor.clearcoat;
      refs.hullMat.transparent = isXray;
      refs.hullMat.opacity = isXray ? 0.24 : 1.0;
      refs.hullMat.needsUpdate = true;

      refs.accentMat.color.set(hullColor.accent);
      refs.accentMat.emissive.set(hullColor.accent);
    }

    refs.hullWire.visible = isXray;
    refs.skeletonGroup.visible = isXray;
    refs.oceanMesh.visible = isOcean;
    refs.showroomGroup.visible = isShowroom || isXray;

    const cStyle = model?.hullProfile?.consoleStyle || 'dual';
    refs.portConsolePod.visible = cStyle === 'dual' || cStyle === 'offshore';
    refs.offshoreBridge.visible = cStyle === 'offshore';

    if (motor && motor.id !== 'none') {
      refs.motorGroup.visible = true;
      const s = motor.scale || 1;
      refs.motorGroup.scale.set(s, s, s);
      refs.motorAccentMat.color.set(motor.accentHex || '#E10600');
      refs.motorAccentMat.emissive.set(motor.accentHex || '#E10600');
    } else {
      refs.motorGroup.visible = false;
    }

    refs.evaGroup.visible = selectedAccs.includes('eva');
    refs.sonarUpgradeGroup.visible = selectedAccs.includes('sonar');
    refs.trollingGroup.visible = selectedAccs.includes('trolling');
    refs.audioGroup.visible = selectedAccs.includes('audio');
    refs.ledGroup.visible = selectedAccs.includes('led');
    refs.trailerGroup.visible = isShowroom && selectedAccs.includes('trailer');
  }, [model, hullColor, motor, selectedAccs, envMode]);

  useEffect(() => {
    const dom = mountRef.current?.querySelector('canvas');
    if (!dom) return;
    if (!isMobileViewport || touchInteractive) {
      dom.dataset.touchActive = '1';
      dom.style.touchAction = 'none';
    } else {
      delete dom.dataset.touchActive;
      dom.style.touchAction = 'pan-y';
    }
  }, [isMobileViewport, touchInteractive]);

  const isHighSpeed = throttle > 72 && envMode === 'ocean' && motor?.id !== 'none';

  return (
    <div
      ref={wrapperRef}
      data-cursor
      className={`relative w-full h-full select-none overflow-hidden bg-[#050507] ${className}`}
    >
      {/* Cantoneiras Táticas Aeroespaciais */}
      <span className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-white/25 z-20" />
      <span className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#E10600]/60 z-20" />
      <span className="pointer-events-none absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-white/25 z-20" />
      <span className="pointer-events-none absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#E10600]/60 z-20" />

      {/* Vinheta Redline quando em Velocidade Extrema (>72%) */}
      {isHighSpeed && (
        <div
          className="pointer-events-none absolute inset-0 z-10 animate-redline"
          style={{
            background:
              'radial-gradient(circle at center, transparent 58%, rgba(225, 6, 0, 0.28) 100%)',
          }}
        />
      )}

      {/* Canvas WebGL */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Botão Fullscreen Cockpit 3D */}
      {enableFullscreenToggle && (
        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Sair da Tela Cheia' : 'Imersão 3D em Tela Cheia'}
          className="hidden sm:flex absolute top-4 right-4 z-30 w-9 h-9 rounded-lg glass-panel hover:border-[#E10600] text-zinc-300 hover:text-white items-center justify-center transition-all"
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      )}

      {/* Hotspots 3D Projetados */}
      {showHotspots &&
        HOTSPOTS_3D.map((hs) => {
          const isSelected = activeHotspotId === hs.id;
          return (
            <button
              key={hs.id}
              ref={(el) => {
                hotspotRefs.current[hs.id] = el;
              }}
              type="button"
              onClick={() => {
                soundFX.playWhoosh();
                if (onSelectHotspot) onSelectHotspot(isSelected ? null : hs);
              }}
              className="absolute top-0 left-0 z-20 group flex items-center gap-2 transition-opacity duration-200"
              style={{ opacity: 0 }}
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#E10600]" />
                <span
                  className={`relative inline-flex h-3 w-3 rounded-full border border-white transition-transform ${
                    isSelected ? 'bg-[#E10600] scale-125' : 'bg-white group-hover:bg-[#E10600]'
                  }`}
                />
              </span>
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-mono-tech font-bold uppercase tracking-wider backdrop-blur-md border transition-all ${
                  isSelected
                    ? 'bg-[#E10600] text-white border-[#E10600] shadow-lg shadow-[#E10600]/40'
                    : 'bg-[#0A0A0C]/90 text-zinc-100 border-white/20 group-hover:border-[#E10600]'
                }`}
              >
                <span className={isSelected ? 'text-white' : 'text-[#E10600]'}>{hs.code}</span>
                <span>{hs.title}</span>
              </span>
            </button>
          );
        })}

      {/* Toggle Giro 360° Touch Mobile */}
      {isMobileViewport && (
        <button
          type="button"
          onClick={() => {
            soundFX.playTick();
            setTouchInteractive((v) => !v);
          }}
          className={`absolute bottom-16 right-3 z-30 px-2.5 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase tracking-wider border backdrop-blur-md transition-all ${
            touchInteractive
              ? 'bg-[#E10600] text-white border-[#E10600]'
              : 'bg-[#0A0A0C]/90 text-white border-white/25'
          }`}
        >
          {touchInteractive ? '✓ 360° Ativo' : 'Giro 360° Touch'}
        </button>
      )}
    </div>
  );
}
