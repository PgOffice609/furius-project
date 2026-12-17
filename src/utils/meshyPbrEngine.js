import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// ============================================================================
// CACHE GLOBAL COMPARTILHADO DE MODELOS .GLB + MOTOR PBR ESTILO MESHY
// ============================================================================
const gltfLoader = new GLTFLoader();
const glbPromiseCache = new Map();

export function loadFormaGlb(url) {
  if (!glbPromiseCache.has(url)) {
    glbPromiseCache.set(
      url,
      new Promise((resolve, reject) => {
        gltfLoader.load(
          url,
          (gltf) => resolve(gltf.scene),
          undefined,
          (err) => reject(err)
        );
      })
    );
  }
  return glbPromiseCache.get(url);
}

let cachedTextures = null;

export function ensureBoxProjectedUVs(geometry, repeatPerMeter = 5.5) {
  if (!geometry) return geometry;
  if (geometry.userData?.hasMeshyBoxUVs) return geometry;

  const geo = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  if (!geo.attributes.normal) {
    geo.computeVertexNormals();
  }

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i += 3) {
    const end = Math.min(i + 3, pos.count);
    let fnx = 0;
    let fny = 0;
    let fnz = 0;
    for (let k = i; k < end; k++) {
      fnx += norm.getX(k);
      fny += norm.getY(k);
      fnz += norm.getZ(k);
    }
    const ax = Math.abs(fnx);
    const ay = Math.abs(fny);
    const az = Math.abs(fnz);
    const mode = ax >= ay && ax >= az ? 0 : ay >= ax && ay >= az ? 1 : 2;

    for (let k = i; k < end; k++) {
      const x = pos.getX(k);
      const y = pos.getY(k);
      const z = pos.getZ(k);
      if (mode === 0) {
        uvs[k * 2] = z * repeatPerMeter;
        uvs[k * 2 + 1] = y * repeatPerMeter;
      } else if (mode === 1) {
        uvs[k * 2] = x * repeatPerMeter;
        uvs[k * 2 + 1] = z * repeatPerMeter;
      } else {
        uvs[k * 2] = x * repeatPerMeter;
        uvs[k * 2 + 1] = y * repeatPerMeter;
      }
    }
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.userData.hasMeshyBoxUVs = true;
  return geo;
}

function getProceduralPbrTextures() {
  if (cachedTextures) return cachedTextures;

  // 1. Trama Fibra de Carbono 3K Twill 2x2
  const carbonColorCanvas = document.createElement('canvas');
  carbonColorCanvas.width = 128;
  carbonColorCanvas.height = 128;
  const cc = carbonColorCanvas.getContext('2d');
  cc.fillStyle = '#0B0B10';
  cc.fillRect(0, 0, 128, 128);

  const carbonBumpCanvas = document.createElement('canvas');
  carbonBumpCanvas.width = 128;
  carbonBumpCanvas.height = 128;
  const cb = carbonBumpCanvas.getContext('2d');
  cb.fillStyle = '#555555';
  cb.fillRect(0, 0, 128, 128);

  const cell = 16;
  for (let gy = 0; gy < 128; gy += cell) {
    for (let gx = 0; gx < 128; gx += cell) {
      const diag = ((gx / cell + gy / cell) % 4 + 4) % 4;
      const bright = diag < 2;
      cc.fillStyle = bright ? '#1B1A26' : '#0D0C13';
      cc.fillRect(gx + 1, gy + 1, cell - 2, cell - 2);

      // Fios internos
      cc.fillStyle = bright ? '#272438' : '#14131D';
      cc.fillRect(gx + 3, gy + 3, cell - 6, cell - 6);

      cb.fillStyle = bright ? '#CFCFCF' : '#424242';
      cb.fillRect(gx + 1, gy + 1, cell - 2, cell - 2);
    }
  }

  const carbonColorTex = new THREE.CanvasTexture(carbonColorCanvas);
  carbonColorTex.wrapS = THREE.RepeatWrapping;
  carbonColorTex.wrapT = THREE.RepeatWrapping;
  carbonColorTex.colorSpace = THREE.SRGBColorSpace;

  const carbonBumpTex = new THREE.CanvasTexture(carbonBumpCanvas);
  carbonBumpTex.wrapS = THREE.RepeatWrapping;
  carbonBumpTex.wrapT = THREE.RepeatWrapping;

  // 2. Alcântara / Couro Náutico Perfurado com Costura Diamante
  const seatColorCanvas = document.createElement('canvas');
  seatColorCanvas.width = 128;
  seatColorCanvas.height = 128;
  const sc = seatColorCanvas.getContext('2d');
  sc.fillStyle = '#111017';
  sc.fillRect(0, 0, 128, 128);

  const seatBumpCanvas = document.createElement('canvas');
  seatBumpCanvas.width = 128;
  seatBumpCanvas.height = 128;
  const sb = seatBumpCanvas.getContext('2d');
  sb.fillStyle = '#B0B0B0';
  sb.fillRect(0, 0, 128, 128);

  // Costura diamante sutil
  sc.strokeStyle = '#3B1C5E';
  sc.lineWidth = 1.5;
  sb.strokeStyle = '#505050';
  sb.lineWidth = 2.2;
  for (const ctx of [sc, sb]) {
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(64, 0);
    ctx.lineTo(128, 64);
    ctx.lineTo(64, 128);
    ctx.closePath();
    ctx.stroke();
  }

  // Micro-furos esportivos respiráveis
  for (let py = 8; py < 128; py += 16) {
    for (let px = 8; px < 128; px += 16) {
      sc.fillStyle = '#07070A';
      sc.beginPath();
      sc.arc(px, py, 1.7, 0, Math.PI * 2);
      sc.fill();

      sb.fillStyle = '#222222';
      sb.beginPath();
      sb.arc(px, py, 2.0, 0, Math.PI * 2);
      sb.fill();
    }
  }

  const seatColorTex = new THREE.CanvasTexture(seatColorCanvas);
  seatColorTex.wrapS = THREE.RepeatWrapping;
  seatColorTex.wrapT = THREE.RepeatWrapping;
  seatColorTex.colorSpace = THREE.SRGBColorSpace;

  const seatBumpTex = new THREE.CanvasTexture(seatBumpCanvas);
  seatBumpTex.wrapS = THREE.RepeatWrapping;
  seatBumpTex.wrapT = THREE.RepeatWrapping;

  // 3. Inox / Alumínio Billet Escovado Anisotrópico CNC
  const brushedCanvas = document.createElement('canvas');
  brushedCanvas.width = 128;
  brushedCanvas.height = 128;
  const bc = brushedCanvas.getContext('2d');
  bc.fillStyle = '#9A9A9A';
  bc.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y++) {
    const v = 120 + ((y * 37 + (y % 5) * 19) % 55);
    bc.fillStyle = `rgb(${v},${v},${v})`;
    bc.fillRect(0, y, 128, 1);
  }
  const brushedBumpTex = new THREE.CanvasTexture(brushedCanvas);
  brushedBumpTex.wrapS = THREE.RepeatWrapping;
  brushedBumpTex.wrapT = THREE.RepeatWrapping;

  // 4. Micro-Flake Metálico Automotivo / Jateado Anodizado
  const flakeCanvas = document.createElement('canvas');
  flakeCanvas.width = 128;
  flakeCanvas.height = 128;
  const fc = flakeCanvas.getContext('2d');
  fc.fillStyle = '#808080';
  fc.fillRect(0, 0, 128, 128);
  let seed = 1337;
  for (let i = 0; i < 900; i++) {
    seed = (seed * 16807) % 2147483647;
    const fx = seed % 128;
    seed = (seed * 16807) % 2147483647;
    const fy = seed % 128;
    const fv = 105 + (i % 70);
    fc.fillStyle = `rgb(${fv},${fv},${fv})`;
    fc.fillRect(fx, fy, 1, 1);
  }
  const flakeBumpTex = new THREE.CanvasTexture(flakeCanvas);
  flakeBumpTex.wrapS = THREE.RepeatWrapping;
  flakeBumpTex.wrapT = THREE.RepeatWrapping;

  cachedTextures = {
    carbonColorTex,
    carbonBumpTex,
    seatColorTex,
    seatBumpTex,
    brushedBumpTex,
    flakeBumpTex,
  };
  return cachedTextures;
}

export function createMeshyPbrMaterialSet() {
  const tex = getProceduralPbrTextures();

  const carbonConsoleMat = new THREE.MeshPhysicalMaterial({
    map: tex.carbonColorTex,
    bumpMap: tex.carbonBumpTex,
    bumpScale: 0.008,
    metalness: 0.48,
    roughness: 0.24,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });

  const alcantaraSeatMat = new THREE.MeshPhysicalMaterial({
    map: tex.seatColorTex,
    bumpMap: tex.seatBumpTex,
    bumpScale: 0.012,
    metalness: 0.12,
    roughness: 0.64,
    sheen: 0.55,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color('#8B5CF6'),
  });

  const brushedChromeMat = new THREE.MeshPhysicalMaterial({
    color: '#F4F4F8',
    bumpMap: tex.brushedBumpTex,
    bumpScale: 0.0022,
    metalness: 0.97,
    roughness: 0.085,
    clearcoat: 0.65,
    clearcoatRoughness: 0.08,
  });

  const anodizedBilletMat = new THREE.MeshPhysicalMaterial({
    color: '#101016',
    bumpMap: tex.flakeBumpTex,
    bumpScale: 0.0035,
    metalness: 0.78,
    roughness: 0.28,
    clearcoat: 0.5,
  });

  const matteRubrailMat = new THREE.MeshStandardMaterial({
    color: '#09090D',
    bumpMap: tex.flakeBumpTex,
    bumpScale: 0.004,
    metalness: 0.2,
    roughness: 0.68,
  });

  return {
    ...tex,
    carbonConsoleMat,
    alcantaraSeatMat,
    brushedChromeMat,
    anodizedBilletMat,
    matteRubrailMat,
  };
}
