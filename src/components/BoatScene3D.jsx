import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FolderOpen, Maximize2, Minimize2 } from 'lucide-react';
import { DEFAULT_EVA_CONFIG, EVA_COLOR_COMBOS, HOTSPOTS_3D } from '../data/furiusData';
import { paintEvaDualToneCanvases } from '../utils/evaTextureEngine';
import {
  createMeshyPbrMaterialSet,
  ensureBoxProjectedUVs,
  loadFormaGlb,
} from '../utils/meshyPbrEngine';
import { soundFX } from '../utils/soundEngine';

// ============================================================================
// ENVIRONMENT MAP PROCEDURAL PBR (PRETO OBSIDIANA, PRATA & VERMELHO FURIUS)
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
        vec3 horizon = vec3(0.15, 0.15, 0.17);
        vec3 zenith = vec3(0.015, 0.015, 0.02);
        vec3 col = h > 0.0 ? mix(horizon, zenith, pow(h, 0.55)) : mix(horizon * 0.45, deep, pow(-h, 0.5));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  envScene.add(new THREE.Mesh(skyGeo, skyMat));

  const stripGeo = new THREE.PlaneGeometry(28, 2.5);
  const stripWhite = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const stripSilver = new THREE.MeshBasicMaterial({ color: 0xcccccc, side: THREE.DoubleSide });
  const stripViolet = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, side: THREE.DoubleSide });

  const overhead = new THREE.Mesh(stripGeo, stripWhite);
  overhead.position.set(0, 14, 0);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  const rimLeft = new THREE.Mesh(stripGeo, stripSilver);
  rimLeft.position.set(-13, 6, 2);
  rimLeft.lookAt(0, 0, 0);
  envScene.add(rimLeft);

  const rimRight = new THREE.Mesh(stripGeo, stripViolet);
  rimRight.position.set(13, 5, -3);
  rimRight.lookAt(0, 0, 0);
  envScene.add(rimRight);

  const target = pmrem.fromScene(envScene, 0.035);
  skyGeo.dispose();
  skyMat.dispose();
  stripGeo.dispose();
  stripWhite.dispose();
  stripSilver.dispose();
  stripViolet.dispose();
  pmrem.dispose();

  return target.texture;
}

// ============================================================================
// TEXTURAS PBR E PROJEÇÃO UV 90° DO PISO NÁUTICO EVA 8MM CNC
// ============================================================================
function createEvaMaterialTextures() {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 1024;
  colorCanvas.height = 1024;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024;
  bumpCanvas.height = 1024;

  paintEvaDualToneCanvases(colorCanvas, bumpCanvas, '#C6843E', '#0D0D10', 'planks');

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.anisotropy = 8;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.anisotropy = 4;

  return { colorCanvas, bumpCanvas, colorTex, bumpTex };
}

function buildEvaGeometryWithWorldUVs(srcGeo) {
  const geo = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
  geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const count = pos.count;
  const uvs = new Float32Array(count * 2);
  const scale = 1.65;

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    if (ny >= nx && ny >= nz) {
      uvs[i * 2] = x * scale;
      uvs[i * 2 + 1] = z * scale;
    } else if (nx >= nz) {
      uvs[i * 2] = y * scale;
      uvs[i * 2 + 1] = z * scale;
    } else {
      uvs[i * 2] = x * scale;
      uvs[i * 2 + 1] = y * scale;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

function createSonarScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#060608';
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(0, 96);
  for (let x = 0; x <= 256; x += 8) {
    const y = 80 + Math.sin(x * 0.06) * 16 + Math.cos(x * 0.15) * 6;
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#A855F7';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#4A0C6B';
  ctx.fillRect(10, 10, 74, 19);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('FORMA CAD', 15, 23);
  ctx.fillStyle = '#CCCCCC';
  ctx.fillText('SONAR UHD', 162, 23);

  return new THREE.CanvasTexture(canvas);
}

const CAMERA_PRESETS = {
  hero:     { pos: [4.95, 2.15, 4.45], target: [0, 0.18, 0.0] },
  quarter:  { pos: [4.75, 2.20, 4.15], target: [0, 0.18, 0.0] },
  trailer:  { pos: [5.45, 1.45, 4.95], target: [0, -0.05, 0.20] },
  deck:     { pos: [2.25, 2.95, 2.10], target: [0, 0.30, 0.65] },
  interior: { pos: [2.45, 3.35, -1.55], target: [0, 0.20, 0.15] },
  stern:    { pos: [2.35, 2.35, -4.25], target: [0, 0.28, -1.75] },
  profile:  { pos: [6.25, 1.05, 0.15], target: [0, 0.06, 0.15] },
  bow:      { pos: [2.45, 1.85, 4.35], target: [0, 0.32, 1.55] },
  cockpit:  { pos: [1.55, 1.75, 1.05], target: [0, 0.45, -0.35] },
  motor:    { pos: [2.15, 1.25, -4.75],target: [0, 0.35, -3.05] },
  top:      { pos: [0.05, 6.60, 0.40], target: [0, 0, 0] },
  xray:     { pos: [4.55, 2.55, 3.25], target: [0, 0.05, 0] },
};

function applyBoatSceneState(refs, { model, hullColor, motor, evaConfig, selectedAccs, envMode }) {
  if (!refs) return;

  const isXray = envMode === 'xray';
  const isOcean = envMode === 'ocean';
  const isShowroom = envMode === 'showroom';

  if (hullColor) {
    refs.sharedHullMat.color.set(isXray ? '#1C1C22' : hullColor.hex);
    refs.sharedHullMat.metalness = isXray ? 0.25 : hullColor.metalness;
    refs.sharedHullMat.roughness = isXray ? 0.18 : hullColor.roughness;
    refs.sharedHullMat.clearcoat = hullColor.clearcoat;
    refs.sharedHullMat.transparent = isXray;
    refs.sharedHullMat.opacity = isXray ? 0.22 : 1.0;
    refs.sharedHullMat.needsUpdate = true;

    refs.sharedAccentMat.color.set(hullColor.accent);
    refs.sharedAccentMat.emissive.set(hullColor.accent);

    if (refs.sharedTrailerAccentMat) {
      const trailerTrim =
        hullColor.accent === '#FFFFFF' || hullColor.accent === '#4A0C6B'
          ? '#8B5CF6'
          : hullColor.accent;
      refs.sharedTrailerAccentMat.color.set(trailerTrim);
      refs.sharedTrailerAccentMat.emissive.set(trailerTrim);
    }
  }

  // Atualiza textura bicolor e layout CNC do EVA quando selecionado
  const effEva = evaConfig || DEFAULT_EVA_CONFIG;
  const combo =
    EVA_COLOR_COMBOS.find((c) => c.id === effEva.colorId) || EVA_COLOR_COMBOS[0];
  const baseHex = effEva.customBaseHex || combo.baseHex;
  const lineHex = effEva.customLineHex || combo.lineHex;
  const patternId = effEva.patternId || 'planks';
  const evaKey = `${baseHex}|${lineHex}|${patternId}`;

  if (refs.evaColorCanvas && refs.lastEvaPaintKey !== evaKey) {
    paintEvaDualToneCanvases(
      refs.evaColorCanvas,
      refs.evaBumpCanvas,
      baseHex,
      lineHex,
      patternId
    );
    refs.evaTex.needsUpdate = true;
    refs.evaBumpTex.needsUpdate = true;
    refs.lastEvaPaintKey = evaKey;
  }

  if (refs.hullWireframe) {
    refs.hullWireframe.visible = isXray;
  }

  refs.oceanMesh.visible = isOcean;
  refs.showroomGroup.visible = isShowroom || isXray;

  const transomZ = model?.hullProfile?.transomZ ?? -2.9;
  refs.motorAnchor.position.set(0, 0.14, transomZ - 0.08);
  refs.sternGlowLight.position.set(0, -0.15, transomZ - 0.35);

  if (motor && motor.id !== 'none') {
    refs.motorAnchor.visible = true;
    const s = motor.scale || 1;
    refs.motorAnchor.scale.set(s, s, s);
    refs.sharedMotorAccentMat.color.set(motor.accentHex || '#8B5CF6');
    refs.sharedMotorAccentMat.emissive.set(motor.accentHex || '#8B5CF6');
  } else {
    refs.motorAnchor.visible = false;
  }

  const accList = selectedAccs || [];
  const g = refs.activeGroups || {};
  if (g.tig_skeleton) g.tig_skeleton.visible = isXray;

  // Visibilidade modular de cada zona do Piso Náutico EVA 8mm (Proa, Cockpit, Popa e Envelopado 90°)
  const evaMode = effEva.mode || 'none';
  const evaZones = effEva.zones || [];
  const showBow = !isXray && (evaMode === 'wrapped' || (evaMode === 'surfaces' && evaZones.includes('bow')));
  const showCockpit =
    !isXray && (evaMode === 'wrapped' || (evaMode === 'surfaces' && evaZones.includes('cockpit')));
  const showStern =
    !isXray && (evaMode === 'wrapped' || (evaMode === 'surfaces' && evaZones.includes('stern')));
  const showWrapped = !isXray && evaMode === 'wrapped';

  if (g.eva_bow) g.eva_bow.visible = showBow;
  if (g.eva_bow_hatches) g.eva_bow_hatches.visible = showBow;
  if (g.eva_cockpit) g.eva_cockpit.visible = showCockpit;
  if (g.eva_stern) g.eva_stern.visible = showStern;
  if (g.eva_stern_hatches) g.eva_stern_hatches.visible = showStern;
  if (g.eva_wrapped) g.eva_wrapped.visible = showWrapped;

  if (g.sonar_extra) g.sonar_extra.visible = accList.includes('sonar');
  if (g.trolling) g.trolling.visible = accList.includes('trolling');
  if (g.audio) g.audio.visible = accList.includes('audio');
  if (g.leds) g.leds.visible = accList.includes('led');

  refs.sternGlowLight.visible = accList.includes('led');
  const showTrailer = isShowroom && accList.includes('trailer');
  refs.trailerGroup.visible = showTrailer;
  if (showTrailer) {
    const bScale = model?.hullProfile?.beamScale ?? 1.0;
    const lScale = model?.hullProfile?.lengthScale ?? 1.0;
    refs.trailerGroup.scale.set(bScale, 1.0, lScale);
    if (refs.trailerWheelNodes?.length) {
      for (const wNode of refs.trailerWheelNodes) {
        wNode.scale.set(1.0, 1.0, 1.0 / lScale);
      }
    }
  }
}

// ============================================================================
// COMPONENTE PRINCIPAL: BOAT SCENE 3D MOVIDO PELOS MODELOS FORMA (.GLB)
// ============================================================================
export default function BoatScene3D({
  model,
  hullColor,
  motor,
  evaConfig = DEFAULT_EVA_CONFIG,
  selectedAccs = ['sonar', 'led'],
  cameraPreset = 'quarter',
  envMode = 'ocean',
  throttle = 28,
  forceHatchesOpen,
  showHotspots = true,
  activeHotspotId = null,
  onSelectHotspot,
  allowWheelZoom = false,
  enableFullscreenToggle = true,
  controlsClassName = 'top-4 right-4',
  className = '',
}) {
  const wrapperRef = useRef(null);
  const mountRef = useRef(null);
  const hotspotRefs = useRef({});
  const [touchInteractive, setTouchInteractive] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [localHatchesOpen, setLocalHatchesOpen] = useState(false);

  const hatchesOpen =
    typeof forceHatchesOpen === 'boolean' ? forceHatchesOpen : localHatchesOpen;

  const stateRef = useRef({
    model,
    hullColor,
    motor,
    evaConfig,
    selectedAccs,
    cameraPreset,
    envMode,
    throttle,
    hatchesOpen,
    showHotspots,
  });

  useEffect(() => {
    stateRef.current = {
      model,
      hullColor,
      motor,
      evaConfig,
      selectedAccs,
      cameraPreset,
      envMode,
      throttle,
      hatchesOpen,
      showHotspots,
    };
  }, [
    model,
    hullColor,
    motor,
    evaConfig,
    selectedAccs,
    cameraPreset,
    envMode,
    throttle,
    hatchesOpen,
    showHotspots,
  ]);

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

  // Inicialização WebGL + Carregamento do Motor Mercury Forma (.glb)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    let disposed = false;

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
    renderer.toneMappingExposure = 1.28;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#000000', 0.04);

    const envMap = createProceduralEnvMap(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 120);
    camera.position.set(4.75, 2.2, 4.15);
    const currentLookAt = new THREE.Vector3(0, 0.18, 0);

    // Iluminação Studio & Oceano Noturno
    scene.add(new THREE.AmbientLight('#CCCCCC', 0.68));

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.65);
    keyLight.position.set(6, 10, 5);
    scene.add(keyLight);

    const silverRim = new THREE.DirectionalLight('#E4E4E7', 1.6);
    silverRim.position.set(-7, 4.5, -4);
    scene.add(silverRim);

    const violetRim = new THREE.PointLight('#8B5CF6', 3.4, 16);
    violetRim.position.set(3.5, 1.8, -3.6);
    scene.add(violetRim);

    // Oceano GLSL Shader
    const oceanGeo = new THREE.PlaneGeometry(65, 65, 128, 128);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uThrottle: { value: 0.28 },
        uGlowColor: { value: new THREE.Color('#8B5CF6') },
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

          float wakeZone = smoothstep(-2.1, -3.4, p.z);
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

          float sternDist = smoothstep(-2.2, -14.0, vPos.z);
          float wakeFoam = smoothstep(0.22, 0.68, vWave) * (0.28 + uThrottle * 1.0) * (1.0 - sternDist * 0.65);
          col = mix(col, foamCol, clamp(wakeFoam, 0.0, 0.88));

          float ledPool = exp(-length(vPos.xz - vec2(0.0, -3.2)) * 0.82) * uGlowStrength;
          col += uGlowColor * ledPool * 0.68;

          float gx = abs(fract(vPos.x * 0.5 - 0.5) - 0.5) / fwidth(vPos.x * 0.5);
          float gz = abs(fract(vPos.z * 0.5 - 0.5) - 0.5) / fwidth(vPos.z * 0.5);
          float grid = 1.0 - min(min(gx, gz), 1.0);
          col += vec3(0.55, 0.36, 0.96) * grid * 0.075 * fade;

          gl_FragColor = vec4(col, fade * 0.96);
        }
      `,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.y = -0.22;
    scene.add(oceanMesh);

    // Piso Showroom Black (Dimensionado para Carreta Furius Tandem Sport Edition)
    const showroomGroup = new THREE.Group();
    const floorDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(8.4, 8.8, 0.08, 64),
      new THREE.MeshStandardMaterial({ color: '#08080A', metalness: 0.78, roughness: 0.2 })
    );
    floorDisk.position.y = -0.62;
    showroomGroup.add(floorDisk);

    const ringGlow = new THREE.Mesh(
      new THREE.RingGeometry(5.15, 5.23, 96),
      new THREE.MeshBasicMaterial({ color: '#8B5CF6', side: THREE.DoubleSide })
    );
    ringGlow.rotation.x = -Math.PI / 2;
    ringGlow.position.y = -0.57;
    showroomGroup.add(ringGlow);

    const gridHelper = new THREE.GridHelper(24, 24, '#7C3AED', '#1C1A26');
    gridHelper.position.y = -0.575;
    showroomGroup.add(gridHelper);
    showroomGroup.visible = false;
    scene.add(showroomGroup);

    // Materiais PBR Compartilhados aplicados aos meshes carregados do Forma (.glb)
    const {
      colorCanvas: evaColorCanvas,
      bumpCanvas: evaBumpCanvas,
      colorTex: evaTex,
      bumpTex: evaBumpTex,
    } = createEvaMaterialTextures();
    const sonarTex = createSonarScreenTexture();
    const meshyPbr = createMeshyPbrMaterialSet();

    const sharedHullMat = new THREE.MeshPhysicalMaterial({
      color: '#581082',
      bumpMap: meshyPbr.flakeBumpTex,
      bumpScale: 0.0014,
      metalness: 0.66,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      reflectivity: 1.0,
      side: THREE.DoubleSide,
    });
    const sharedAccentMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      emissive: '#FFFFFF',
      emissiveIntensity: 0.18,
      metalness: 0.45,
      roughness: 0.22,
    });
    const sharedGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#09090D',
      metalness: 0.2,
      roughness: 0.04,
      transparent: true,
      opacity: 0.7,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
    });
    const sharedChromeMat = meshyPbr.brushedChromeMat;
    const sharedCarbonMat = meshyPbr.carbonConsoleMat;
    const sharedSeatMat = meshyPbr.alcantaraSeatMat;
    const sharedAnodizedMat = meshyPbr.anodizedBilletMat;
    const sharedRubrailMat = meshyPbr.matteRubrailMat;
    const sharedHatchMat = new THREE.MeshPhysicalMaterial({
      color: '#18181D',
      bumpMap: meshyPbr.brushedBumpTex,
      bumpScale: 0.002,
      metalness: 0.7,
      roughness: 0.28,
      clearcoat: 0.55,
    });
    const sharedEvaMat = new THREE.MeshStandardMaterial({
      map: evaTex,
      bumpMap: evaBumpTex,
      bumpScale: 0.022,
      roughness: 0.82,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const sharedSonarMat = new THREE.MeshStandardMaterial({
      map: sonarTex,
      emissive: '#FFFFFF',
      emissiveMap: sonarTex,
      emissiveIntensity: 0.95,
      roughness: 0.15,
    });
    const sharedMotorBlackMat = new THREE.MeshPhysicalMaterial({
      color: '#070709',
      bumpMap: meshyPbr.flakeBumpTex,
      bumpScale: 0.001,
      metalness: 0.74,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const sharedMotorAccentMat = new THREE.MeshStandardMaterial({
      color: '#8B5CF6',
      emissive: '#7C3AED',
      emissiveIntensity: 0.38,
      metalness: 0.55,
      roughness: 0.18,
    });

    // Boat Root + Container p/ o Modelo Forma (.glb) + Motor Forma (.glb)
    const boatRoot = new THREE.Group();
    scene.add(boatRoot);

    const boatModelHolder = new THREE.Group();
    boatRoot.add(boatModelHolder);

    // Luz Subaquática Real na Popa (Violet-Glow)
    const sternGlowLight = new THREE.PointLight('#8B5CF6', 3.0, 6.2);
    sternGlowLight.position.set(0, -0.15, -3.25);
    boatRoot.add(sternGlowLight);

    // Carreta Rodoviária Furius Tandem Sport Edition Forma 3D (.glb)
    const trailerGroup = new THREE.Group();
    trailerGroup.visible = false;
    boatRoot.add(trailerGroup);

    const sharedTrailerFrameMat = new THREE.MeshPhysicalMaterial({
      color: '#0A0A0F',
      metalness: 0.76,
      roughness: 0.19,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const sharedTrailerAccentMat = new THREE.MeshStandardMaterial({
      color: '#8B5CF6',
      emissive: '#7C3AED',
      emissiveIntensity: 0.34,
      metalness: 0.62,
      roughness: 0.2,
    });
    const sharedTrailerTireMat = new THREE.MeshStandardMaterial({
      color: '#08080B',
      metalness: 0.08,
      roughness: 0.86,
    });
    const sharedTrailerCarpetMat = new THREE.MeshStandardMaterial({
      color: '#131319',
      metalness: 0.05,
      roughness: 0.92,
    });
    const sharedTrailerLedMat = new THREE.MeshStandardMaterial({
      color: '#E9D5FF',
      emissive: '#A855F7',
      emissiveIntensity: 1.5,
      roughness: 0.15,
    });

    const trailerWheelNodes = [];
    loadFormaGlb('/models/furius-trailer.glb')
      .then((trailerScene) => {
        if (disposed) return;
        const trailerClone = trailerScene.clone(true);
        trailerClone.traverse((node) => {
          if (
            node.isMesh &&
            Math.abs(node.position.z) > 0.2 &&
            Math.abs(node.position.y + 0.39) < 0.05
          ) {
            trailerWheelNodes.push(node);
          }
          if (!node.isMesh) return;
          const mName = node.material?.name || '';
          if (mName === 'trailer_frame' || mName === 'anodized_black') {
            node.material = sharedTrailerFrameMat;
          } else if (mName === 'trailer_accent') {
            node.material = sharedTrailerAccentMat;
          } else if (mName === 'chrome_steel' || mName === 'brushed_titanium') {
            node.material = sharedChromeMat;
          } else if (mName === 'tire_rubber') {
            node.material = sharedTrailerTireMat;
          } else if (mName === 'bunk_carpet') {
            node.material = sharedTrailerCarpetMat;
          } else if (mName === 'eva_foam') {
            node.geometry = buildEvaGeometryWithWorldUVs(node.geometry);
            node.material = sharedEvaMat;
          } else if (mName === 'trailer_led') {
            node.material = sharedTrailerLedMat;
          }
        });
        trailerGroup.add(trailerClone);
        if (sceneRefs.current) {
          applyBoatSceneState(sceneRefs.current, stateRef.current);
        }
      })
      .catch(() => {});

    // Grupo do Motor Oficial Mercury Forma (.glb) + Hélice 4 Pás (.glb)
    const motorAnchor = new THREE.Group();
    motorAnchor.position.set(0, 0.15, -2.98);
    boatRoot.add(motorAnchor);

    const propellerSpinPivot = new THREE.Group();
    // Eixo exato do torpedo Sport Master em coordenadas glTF (y_gltf = -0.45, z_gltf = -0.44)
    propellerSpinPivot.position.set(0, -0.45, -0.44);
    motorAnchor.add(propellerSpinPivot);

    Promise.all([
      loadFormaGlb('/models/mercury-engine.glb'),
      loadFormaGlb('/models/mercury-prop.glb'),
    ])
      .then(([engineScene, propScene]) => {
        if (disposed) return;
        const engineClone = engineScene.clone(true);
        engineClone.traverse((node) => {
          if (!node.isMesh) return;
          const mName = node.material?.name || '';
          if (mName === 'mercury_gloss_black') node.material = sharedMotorBlackMat;
          else if (mName === 'motor_accent') node.material = sharedMotorAccentMat;
          else if (mName === 'chrome_steel' || mName === 'brushed_titanium') node.material = sharedChromeMat;
        });
        motorAnchor.add(engineClone);

        const propClone = propScene.clone(true);
        propClone.traverse((node) => {
          if (node.isMesh) node.material = sharedChromeMat;
        });
        propellerSpinPivot.add(propClone);
      })
      .catch(() => {});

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
      boatModelHolder,
      sharedHullMat,
      sharedAccentMat,
      sharedGlassMat,
      sharedChromeMat,
      sharedCarbonMat,
      sharedSeatMat,
      sharedAnodizedMat,
      sharedRubrailMat,
      sharedHatchMat,
      sharedEvaMat,
      evaColorCanvas,
      evaBumpCanvas,
      evaTex,
      evaBumpTex,
      lastEvaPaintKey: '',
      sharedSonarMat,
      sharedMotorAccentMat,
      sharedTrailerAccentMat,
      motorAnchor,
      sternGlowLight,
      trailerGroup,
      trailerWheelNodes,
      oceanMesh,
      oceanMat,
      showroomGroup,
      // Grupos dinâmicos dentro do barco Forma atual
      activeGroups: {},
      hullWireframe: null,
    };

    // Controles de Órbita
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
        0.55,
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
      const prof = st.model?.hullProfile || { lengthScale: 1, beamScale: 1, transomZ: -2.9 };

      // Speed-Warp FOV
      const targetFov = 39 + activeThrottle * 9.5;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.08);
        camera.updateProjectionMatrix();
      }

      // Física Hidrodinâmica na Água vs Apoio Preciso na Carreta Furius no Showroom
      const trailerActive =
        st.envMode === 'showroom' && (st.selectedAccs || []).includes('trailer');
      if (st.envMode === 'ocean') {
        const heave = Math.sin(elapsed * (1.8 + activeThrottle * 5.8)) * (0.024 + activeThrottle * 0.015);
        const roll = Math.cos(elapsed * 1.35) * (0.026 * (1 - activeThrottle * 0.55));
        const planingPitch = -Math.sin(Math.min(1, activeThrottle * 1.25) * Math.PI * 0.65) * 0.075;
        boatRoot.position.y = THREE.MathUtils.lerp(boatRoot.position.y, heave + activeThrottle * 0.09, 0.1);
        boatRoot.rotation.z = THREE.MathUtils.lerp(boatRoot.rotation.z, roll, 0.1);
        boatRoot.rotation.x = THREE.MathUtils.lerp(boatRoot.rotation.x, planingPitch, 0.08);
        motorAnchor.rotation.x = THREE.MathUtils.lerp(motorAnchor.rotation.x, 0, 0.1);
      } else {
        const targetShowroomY = trailerActive ? 0.12 : 0.05;
        boatRoot.position.y = THREE.MathUtils.lerp(boatRoot.position.y, targetShowroomY, 0.1);
        boatRoot.rotation.z = THREE.MathUtils.lerp(boatRoot.rotation.z, 0, 0.1);
        boatRoot.rotation.x = THREE.MathUtils.lerp(boatRoot.rotation.x, 0, 0.1);
        motorAnchor.rotation.x = THREE.MathUtils.lerp(
          motorAnchor.rotation.x,
          trailerActive ? 0.2 : 0,
          0.1
        );
      }

      // Animação Interativa de Abertura das Tampas Forma 3D + Placas de EVA coladas nas tampas!
      const actGroups = sceneRefs.current?.activeGroups;
      const hatchesGrp = actGroups?.hatches;
      if (hatchesGrp) {
        const targetLift = st.hatchesOpen ? 0.24 : 0.0;
        const targetTilt = st.hatchesOpen ? -0.06 : 0.0;
        const nextY = THREE.MathUtils.lerp(hatchesGrp.position.y, targetLift, 0.12);
        const nextRx = THREE.MathUtils.lerp(hatchesGrp.rotation.x, targetTilt, 0.12);
        hatchesGrp.position.y = nextY;
        hatchesGrp.rotation.x = nextRx;

        if (actGroups.eva_bow_hatches) {
          actGroups.eva_bow_hatches.position.y = nextY;
          actGroups.eva_bow_hatches.rotation.x = nextRx;
        }
        if (actGroups.eva_stern_hatches) {
          actGroups.eva_stern_hatches.position.y = nextY;
          actGroups.eva_stern_hatches.rotation.x = nextRx;
        }
      }

      // Rotação da Hélice 4 Pás Forma 3D (pausada quando estacionado sobre a carreta no Showroom)
      if (!trailerActive) {
        propellerSpinPivot.rotation.z += dt * (2.8 + activeThrottle * 46.0) * (hasMotor ? 1 : 0);
      }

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
              posArr[idx + 2] = (prof.transomZ || -2.9) - 0.25;
            } else {
              posArr[idx] = v.side * (0.92 * (prof.beamScale || 1));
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
            hs.pos[0] * (prof.beamScale || 1),
            hs.pos[1] + boatRoot.position.y,
            hs.pos[2] * (prof.lengthScale || 1)
          );
          tempVec.project(camera);
          const inFront = tempVec.z < 1;
          const rawX = (tempVec.x * 0.5 + 0.5) * cw;
          const rawY = (-tempVec.y * 0.5 + 0.5) * ch;
          const padX = cw < 640 ? 28 : 142;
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
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      if (container.contains(dom)) container.removeChild(dom);
      envMap.dispose();
      evaTex.dispose();
      evaBumpTex.dispose();
      sonarTex.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      sprayGeo.dispose();
      sprayMat.dispose();
      renderer.dispose();
    };
  }, [allowWheelZoom]);

  // Carrega e troca dinamicamente o arquivo Forma (.glb) quando o modelo do barco muda!
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    let cancelled = false;

    const glbUrl = model?.glbPath || '/models/makinus-630.glb';
    loadFormaGlb(glbUrl)
      .then((templateScene) => {
        if (cancelled || !sceneRefs.current) return;

        // Limpa casco anterior
        while (refs.boatModelHolder.children.length > 0) {
          refs.boatModelHolder.remove(refs.boatModelHolder.children[0]);
        }

        const boatInstance = templateScene.clone(true);
        const groups = {};
        let hullMeshForWire = null;

        boatInstance.traverse((node) => {
          if (
            !node.isMesh &&
            node.name &&
            [
              'hull',
              'deck',
              'hatches',
              'seat_bases',
              'cockpit',
              'eva_bow',
              'eva_bow_hatches',
              'eva_cockpit',
              'eva_stern',
              'eva_stern_hatches',
              'eva_wrapped',
              'sonar_extra',
              'trolling',
              'audio',
              'leds',
              'tig_skeleton',
            ].includes(node.name)
          ) {
            groups[node.name] = node;
          }

          if (!node.isMesh) return;
          const mName = node.material?.name || '';
          if (mName === 'hull_paint') {
            node.geometry = ensureBoxProjectedUVs(node.geometry, 3.0);
            node.material = refs.sharedHullMat;
            if (node.name === 'hull_body') hullMeshForWire = node;
          } else if (mName === 'hull_accent') {
            node.material = refs.sharedAccentMat;
          } else if (mName === 'smoked_glass') {
            node.material = refs.sharedGlassMat;
          } else if (mName === 'chrome_steel' || mName === 'tig_aluminum') {
            node.geometry = ensureBoxProjectedUVs(node.geometry, 6.0);
            node.material = refs.sharedChromeMat;
          } else if (mName === 'carbon_console') {
            node.geometry = ensureBoxProjectedUVs(node.geometry, 9.0);
            node.material = refs.sharedCarbonMat;
          } else if (mName === 'seat_upholstery') {
            node.geometry = ensureBoxProjectedUVs(node.geometry, 7.5);
            node.material = refs.sharedSeatMat;
          } else if (mName === 'anodized_black' || mName === 'deck_metal') {
            node.geometry = ensureBoxProjectedUVs(node.geometry, 5.0);
            node.material = refs.sharedAnodizedMat;
          } else if (mName === 'matte_rubrail') {
            node.geometry = ensureBoxProjectedUVs(node.geometry, 6.0);
            node.material = refs.sharedRubrailMat;
          } else if (mName === 'hatch_aluminum') {
            node.geometry = ensureBoxProjectedUVs(node.geometry, 5.0);
            node.material = refs.sharedHatchMat;
          } else if (mName === 'eva_foam') {
            node.geometry = buildEvaGeometryWithWorldUVs(node.geometry);
            node.material = refs.sharedEvaMat;
          } else if (mName === 'sonar_screen') {
            node.material = refs.sharedSonarMat;
          }
        });

        // Wireframe CAD Branco para Modo Raio-X sobre o casco real Forma
        if (hullMeshForWire?.geometry) {
          const wire = new THREE.LineSegments(
            new THREE.WireframeGeometry(hullMeshForWire.geometry),
            new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.2 })
          );
          wire.position.copy(hullMeshForWire.position);
          wire.rotation.copy(hullMeshForWire.rotation);
          wire.scale.copy(hullMeshForWire.scale);
          wire.visible = stateRef.current.envMode === 'xray';
          boatInstance.add(wire);
          refs.hullWireframe = wire;
        }

        refs.activeGroups = groups;
        refs.boatModelHolder.add(boatInstance);
        applyBoatSceneState(refs, stateRef.current);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [model?.glbPath]);

  // Atualiza materiais, piso EVA bicolor e opcionais em tempo real sem recarregar o .glb
  useEffect(() => {
    applyBoatSceneState(sceneRefs.current, {
      model,
      hullColor,
      motor,
      evaConfig,
      selectedAccs,
      envMode,
    });
  }, [model, hullColor, motor, evaConfig, selectedAccs, envMode]);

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
      className={`relative w-full h-full select-none overflow-hidden bg-[#000000] ${className}`}
    >
      {/* Cantoneiras Táticas Aeroespaciais */}
      <span className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-white/25 z-20" />
      <span className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#A855F7]/70 z-20" />
      <span className="pointer-events-none absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-white/25 z-20" />
      <span className="pointer-events-none absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#A855F7]/70 z-20" />

      {isHighSpeed && (
        <div
          className="pointer-events-none absolute inset-0 z-10 animate-redline"
          style={{
            background:
              'radial-gradient(circle at center, transparent 58%, rgba(124, 58, 237, 0.34) 100%)',
          }}
        />
      )}

      {/* Canvas WebGL */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Ações Superiores Direitas: Abrir Tampas 3D (Forma) + Fullscreen */}
      <div className={`hidden sm:flex items-center gap-2 absolute z-30 ${controlsClassName}`}>
        {typeof forceHatchesOpen !== 'boolean' && (
          <button
            type="button"
            onClick={() => {
              const nextOpen = !hatchesOpen;
              soundFX.playHatchToggle(nextOpen);
              if (nextOpen) {
                soundFX.speakTelemetry('Tampas náuticas abertas para inspeção dos paióis e viveiro aerado.');
              }
              setLocalHatchesOpen(nextOpen);
            }}
            className={`px-3 py-2 rounded-lg text-[10px] font-mono-tech font-bold uppercase tracking-wider inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              hatchesOpen
                ? 'bg-furius-brand text-white border-[#A855F7] shadow-lg shadow-[#7C3AED]/35'
                : 'glass-panel text-zinc-200 hover:border-[#A855F7]'
            }`}
            title="Levantar tampas em 3D para inspecionar os paióis e o viveiro aerado"
          >
            <FolderOpen size={13} />
            <span>{hatchesOpen ? 'Fechar Tampas 3D' : 'Abrir Tampas 3D'}</span>
          </button>
        )}

        {enableFullscreenToggle && (
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Sair da Tela Cheia' : 'Imersão 3D em Tela Cheia'}
            className="w-9 h-9 rounded-lg glass-panel hover:border-[#A855F7] text-zinc-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        )}
      </div>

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
                soundFX.playSonarPing();
                if (!isSelected) {
                  soundFX.speakTelemetry(`${hs.title}: ${hs.detail}`);
                }
                if (onSelectHotspot) onSelectHotspot(isSelected ? null : hs);
              }}
              className="absolute top-0 left-0 z-20 group flex items-center gap-2 transition-opacity duration-200"
              style={{ opacity: 0 }}
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#8B5CF6]" />
                <span
                  className={`relative inline-flex h-3 w-3 rounded-full border border-white transition-transform ${
                    isSelected ? 'bg-[#A855F7] scale-125' : 'bg-white group-hover:bg-[#A855F7]'
                  }`}
                />
              </span>
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-mono-tech font-bold uppercase tracking-wider backdrop-blur-md border transition-all ${
                  isSelected
                    ? 'bg-furius-brand text-white border-[#A855F7] shadow-lg shadow-[#7C3AED]/40'
                    : 'bg-[#09080E]/90 text-zinc-100 border-white/20 group-hover:border-[#A855F7]'
                }`}
              >
                <span className={isSelected ? 'text-white' : 'text-[#A855F7]'}>{hs.code}</span>
                <span>{hs.title}</span>
              </span>
            </button>
          );
        })}

      {/* Toggle Giro 360° Touch Mobile */}
      {isMobileViewport && (
        <div className="absolute bottom-16 right-3 z-30 flex items-center gap-1.5">
          {typeof forceHatchesOpen !== 'boolean' && (
            <button
              type="button"
              onClick={() => {
                const nextOpen = !hatchesOpen;
                soundFX.playHatchToggle(nextOpen);
                setLocalHatchesOpen(nextOpen);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase border backdrop-blur-md ${
                hatchesOpen
                  ? 'bg-furius-brand text-white border-[#A855F7]'
                  : 'bg-[#09080E]/90 text-zinc-200 border-white/20'
              }`}
            >
              {hatchesOpen ? 'Fechar Tampas' : 'Abrir Tampas'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundFX.playTick();
              setTouchInteractive((v) => !v);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase tracking-wider border backdrop-blur-md transition-all ${
              touchInteractive
                ? 'bg-furius-brand text-white border-[#A855F7]'
                : 'bg-[#09080E]/90 text-white border-white/25'
            }`}
          >
            {touchInteractive ? '✓ 360°' : '360° Touch'}
          </button>
        </div>
      )}
    </div>
  );
}
