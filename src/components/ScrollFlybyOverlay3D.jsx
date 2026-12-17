import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createMeshyPbrMaterialSet,
  ensureBoxProjectedUVs,
  loadFormaGlb,
} from '../utils/meshyPbrEngine';
import { soundFX } from '../utils/soundEngine';

// ============================================================================
// CAMADA WEBGL DE PASSAGEM 3D GUIADA PELO SCROLL (SCROLL FLYBY 3D OVERLAY)
// Renderiza 4 conjuntos 3D Forma + PBR Meshy cruzando a tela dinamicamente
// conforme o usuário rola entre as seções do site, com rastro neon e Doppler!
// ============================================================================

const FLYBY_WINDOWS = [
  {
    id: 'gtr-flyby',
    start: 0.075,
    end: 0.245,
    direction: 1,
    soundKind: 'boat',
    badge: 'PASSAGEM 3D • FURIUS GT-R 750 STEPPED-V (88 NÓS)',
  },
  {
    id: 'prop-flyby',
    start: 0.305,
    end: 0.465,
    direction: -1,
    soundKind: 'prop',
    badge: 'PASSAGEM 3D • HÉLICE INOX 4 PÁS REVOLUTION-X',
  },
  {
    id: 'helm-flyby',
    start: 0.555,
    end: 0.705,
    direction: 1,
    soundKind: 'helm',
    badge: 'PASSAGEM 3D • VOLANTE CARBON 3K & BILLET CNC',
  },
  {
    id: 'engine-flyby',
    start: 0.775,
    end: 0.935,
    direction: -1,
    soundKind: 'engine',
    badge: 'PASSAGEM 3D • MERCURY RACING V10 400R SPORT MASTER',
  },
];

function createFlybyEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#05040A');

  const stripGeo = new THREE.PlaneGeometry(24, 3);
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const violetMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide });
  const silverMat = new THREE.MeshBasicMaterial({ color: 0xd4d4d8, side: THREE.DoubleSide });

  const top = new THREE.Mesh(stripGeo, whiteMat);
  top.position.set(0, 11, 2);
  top.rotation.x = Math.PI / 2;
  envScene.add(top);

  const left = new THREE.Mesh(stripGeo, violetMat);
  left.position.set(-11, 3, 4);
  left.lookAt(0, 0, 0);
  envScene.add(left);

  const right = new THREE.Mesh(stripGeo, silverMat);
  right.position.set(11, 4, 3);
  right.lookAt(0, 0, 0);
  envScene.add(right);

  const tex = pmrem.fromScene(envScene).texture;
  stripGeo.dispose();
  whiteMat.dispose();
  violetMat.dispose();
  silverMat.dispose();
  pmrem.dispose();
  return tex;
}

export default function ScrollFlybyOverlay3D({ enabled = true }) {
  const mountRef = useRef(null);
  const [activeBadge, setActiveBadge] = useState(null);
  const activeBadgeRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const container = mountRef.current;
    if (!container) return undefined;

    let disposed = false;
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 800;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envMap = createFlybyEnvMap(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(0, 0, 7.6);
    camera.lookAt(0, 0, 0);

    // Iluminação Dramática de Passagem Aeroespacial
    scene.add(new THREE.AmbientLight('#D8D8E4', 0.85));

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.9);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    const violetRim = new THREE.DirectionalLight('#A855F7', 3.2);
    violetRim.position.set(-6, -3, 5);
    scene.add(violetRim);

    const backRim = new THREE.PointLight('#7C3AED', 4.0, 18);
    backRim.position.set(0, 2, -2);
    scene.add(backRim);

    // Materiais PBR Meshy-style para os 4 Modelos de Flyby
    const pbr = createMeshyPbrMaterialSet();
    const hullRoyalMat = new THREE.MeshPhysicalMaterial({
      color: '#4A0C6B',
      bumpMap: pbr.flakeBumpTex,
      bumpScale: 0.0015,
      metalness: 0.68,
      roughness: 0.13,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide,
    });
    const violetGlowMat = new THREE.MeshStandardMaterial({
      color: '#C084FC',
      emissive: '#8B5CF6',
      emissiveIntensity: 0.72,
      metalness: 0.55,
      roughness: 0.18,
    });
    const motorGlossMat = new THREE.MeshPhysicalMaterial({
      color: '#060609',
      bumpMap: pbr.flakeBumpTex,
      bumpScale: 0.001,
      metalness: 0.76,
      roughness: 0.09,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#0A0A10',
      metalness: 0.25,
      roughness: 0.04,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
    });
    const evaGoldMat = new THREE.MeshStandardMaterial({
      color: '#B87A3D',
      bumpMap: pbr.flakeBumpTex,
      bumpScale: 0.005,
      roughness: 0.78,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });

    const decorateMesh = (node) => {
      if (!node.isMesh) return;
      const mName = node.material?.name || '';
      if (mName === 'hull_paint') {
        node.geometry = ensureBoxProjectedUVs(node.geometry, 3.0);
        node.material = hullRoyalMat;
      } else if (mName === 'hull_accent' || mName === 'motor_accent' || mName === 'led_glow' || mName === 'sonar_screen') {
        node.material = violetGlowMat;
      } else if (mName === 'carbon_console') {
        node.geometry = ensureBoxProjectedUVs(node.geometry, 9.5);
        node.material = pbr.carbonConsoleMat;
      } else if (mName === 'seat_upholstery') {
        node.geometry = ensureBoxProjectedUVs(node.geometry, 7.5);
        node.material = pbr.alcantaraSeatMat;
      } else if (
        mName === 'chrome_steel' ||
        mName === 'polished_stainless' ||
        mName === 'brushed_titanium' ||
        mName === 'tig_aluminum'
      ) {
        node.geometry = ensureBoxProjectedUVs(node.geometry, 6.0);
        node.material = pbr.brushedChromeMat;
      } else if (mName === 'mercury_gloss_black') {
        node.geometry = ensureBoxProjectedUVs(node.geometry, 4.5);
        node.material = motorGlossMat;
      } else if (mName === 'anodized_black' || mName === 'deck_metal' || mName === 'hatch_aluminum') {
        node.geometry = ensureBoxProjectedUVs(node.geometry, 5.5);
        node.material = pbr.anodizedBilletMat;
      } else if (mName === 'smoked_glass') {
        node.material = glassMat;
      } else if (mName === 'eva_foam') {
        node.geometry = ensureBoxProjectedUVs(node.geometry, 5.0);
        node.material = evaGoldMat;
      } else if (mName === 'matte_rubrail' || mName === 'matte_rubber') {
        node.material = pbr.matteRubrailMat;
      }
    };

    // 4 Grupos de Passagem 3D
    const gtrActor = new THREE.Group();
    gtrActor.visible = false;
    scene.add(gtrActor);

    const gtrPropPivot = new THREE.Group();

    const propActor = new THREE.Group();
    propActor.visible = false;
    scene.add(propActor);
    const propMacroSpin = new THREE.Group();
    propActor.add(propMacroSpin);

    const helmActor = new THREE.Group();
    helmActor.visible = false;
    scene.add(helmActor);
    const helmSpin = new THREE.Group();
    helmActor.add(helmSpin);

    const engineActor = new THREE.Group();
    engineActor.visible = false;
    scene.add(engineActor);
    const enginePropSpin = new THREE.Group();
    enginePropSpin.position.set(0, -0.45, -0.44);

    // Partículas de Rastro Hidrodinâmico / Turbina Violeta-Prata acompanhando o modelo ativo
    const trailCount = 90;
    const trailPos = new Float32Array(trailCount * 3);
    const trailSeeds = [];
    for (let i = 0; i < trailCount; i++) {
      trailSeeds.push({
        lag: (i / trailCount) * 2.9,
        spreadY: (Math.random() - 0.5) * 0.55,
        spreadZ: (Math.random() - 0.5) * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    const trailMat = new THREE.PointsMaterial({
      color: '#C084FC',
      size: 0.085,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const trailPoints = new THREE.Points(trailGeo, trailMat);
    trailPoints.visible = false;
    scene.add(trailPoints);

    // Carrega os modelos .GLB a partir do cache global compartilhado
    Promise.all([
      loadFormaGlb('/models/furius-gtr.glb'),
      loadFormaGlb('/models/mercury-engine.glb'),
      loadFormaGlb('/models/mercury-prop.glb'),
      loadFormaGlb('/models/furius-helm.glb'),
    ])
      .then(([gtrScene, engineScene, propScene, helmScene]) => {
        if (disposed) return;

        // 1. Furius GT-R 750 + Mercury V10 acoplado na popa
        const gtrClone = gtrScene.clone(true);
        gtrClone.traverse((node) => {
          if (node.name === 'tig_skeleton' || node.name === 'eva_wrapped') {
            node.visible = false;
          }
          decorateMesh(node);
        });
        const gtrUnit = new THREE.Group();
        gtrUnit.add(gtrClone);

        const gtrEngine = engineScene.clone(true);
        gtrEngine.traverse(decorateMesh);
        const gtrMotorAnchor = new THREE.Group();
        gtrMotorAnchor.position.set(0, 0.14, -3.38);
        gtrMotorAnchor.scale.setScalar(1.12);
        gtrMotorAnchor.add(gtrEngine);

        gtrPropPivot.position.set(0, -0.45, -0.44);
        const gtrProp = propScene.clone(true);
        gtrProp.traverse(decorateMesh);
        gtrPropPivot.add(gtrProp);
        gtrMotorAnchor.add(gtrPropPivot);

        gtrUnit.add(gtrMotorAnchor);
        gtrUnit.scale.setScalar(0.42);
        gtrActor.add(gtrUnit);

        // 2. Hélice Inox 4 Pás Macro
        const macroProp = propScene.clone(true);
        macroProp.traverse(decorateMesh);
        macroProp.scale.setScalar(4.4);
        propMacroSpin.add(macroProp);

        // 3. Volante Esportivo Carbon 3K & Billet Furius
        const helmClone = helmScene.clone(true);
        helmClone.traverse(decorateMesh);
        helmClone.scale.setScalar(3.5);
        helmSpin.add(helmClone);

        // 4. Motor Completo Mercury Racing V10 400R + Hélice
        const heroEngine = engineScene.clone(true);
        heroEngine.traverse(decorateMesh);
        const heroEngineWrap = new THREE.Group();
        heroEngineWrap.position.set(0, -0.18, 0);
        heroEngineWrap.add(heroEngine);

        const heroEngineProp = propScene.clone(true);
        heroEngineProp.traverse(decorateMesh);
        enginePropSpin.add(heroEngineProp);
        heroEngineWrap.add(enginePropSpin);

        heroEngineWrap.scale.setScalar(1.48);
        engineActor.add(heroEngineWrap);

        wakeLoop();
      })
      .catch(() => {});

    // Controle de Scroll Suavizado + Pausa Inteligente de GPU quando ocioso
    const readScrollProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      return Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    let targetP = readScrollProgress();
    let smoothP = targetP;
    let rafId = null;
    let lastTime = performance.now();
    let wasCleared = false;
    const firedWindowRef = new Set();

    const setBadgeSafe = (nextBadge) => {
      if (activeBadgeRef.current !== nextBadge) {
        activeBadgeRef.current = nextBadge;
        setActiveBadge(nextBadge);
      }
    };

    const updateTrail = (anchorPos, dirX, elapsed, opacityScale) => {
      const arr = trailGeo.attributes.position.array;
      for (let i = 0; i < trailCount; i++) {
        const s = trailSeeds[i];
        arr[i * 3] = anchorPos.x - dirX * s.lag;
        arr[i * 3 + 1] =
          anchorPos.y + s.spreadY + Math.sin(elapsed * 3.5 + s.phase) * 0.08;
        arr[i * 3 + 2] = anchorPos.z + s.spreadZ - 0.35;
      }
      trailGeo.attributes.position.needsUpdate = true;
      trailMat.opacity = 0.58 * opacityScale;
    };

    const tick = (now) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now * 0.001;

      const prevP = smoothP;
      smoothP = THREE.MathUtils.lerp(smoothP, targetP, 0.11);
      const velocity = Math.abs(targetP - prevP);

      // Reseta visibilidade dos 4 atores
      gtrActor.visible = false;
      propActor.visible = false;
      helmActor.visible = false;
      engineActor.visible = false;
      trailPoints.visible = false;

      const isCompact = window.innerWidth < 768;
      const spanX = isCompact ? 4.4 : 7.4;
      const scaleResponsive = isCompact ? 0.68 : 1.0;

      let activeWin = null;
      let localU = 0;

      for (const win of FLYBY_WINDOWS) {
        if (smoothP >= win.start && smoothP <= win.end) {
          activeWin = win;
          localU = (smoothP - win.start) / (win.end - win.start);
          break;
        } else if (smoothP < win.start - 0.04 || smoothP > win.end + 0.04) {
          firedWindowRef.delete(win.id);
        }
      }

      if (activeWin) {
        wasCleared = false;
        const envAlpha = Math.sin(Math.PI * Math.max(0, Math.min(1, localU)));

        // Dispara som Doppler estéreo ao cruzar a zona central com movimento real de scroll
        if (
          localU > 0.34 &&
          localU < 0.66 &&
          velocity > 0.0012 &&
          !firedWindowRef.has(activeWin.id)
        ) {
          firedWindowRef.add(activeWin.id);
          soundFX.playFlybyDoppler(activeWin.direction, activeWin.soundKind);
        }

        setBadgeSafe(envAlpha > 0.22 ? activeWin.badge : null);

        if (activeWin.id === 'gtr-flyby') {
          gtrActor.visible = true;
          gtrActor.scale.setScalar(scaleResponsive);
          const x = THREE.MathUtils.lerp(-spanX * 1.12, spanX * 1.12, localU);
          const y = THREE.MathUtils.lerp(-1.45, 1.35, localU) + Math.sin(localU * Math.PI) * 0.28;
          const z = -1.6 + Math.sin(localU * Math.PI) * 2.55;
          gtrActor.position.set(x, y, z);
          // Aponta a proa (+Z do modelo Forma) na diagonal direita-frente com inclinação esportiva!
          gtrActor.rotation.set(
            -0.16 + Math.sin(localU * Math.PI) * 0.08,
            Math.PI * 0.44 - localU * 0.22,
            -0.42 * Math.sin(localU * Math.PI)
          );
          gtrPropPivot.rotation.z += dt * 36;
          trailPoints.visible = true;
          updateTrail(gtrActor.position, 1, elapsed, envAlpha);
        } else if (activeWin.id === 'prop-flyby') {
          propActor.visible = true;
          propActor.scale.setScalar(scaleResponsive);
          const x = THREE.MathUtils.lerp(spanX * 1.05, -spanX * 1.05, localU);
          const y = THREE.MathUtils.lerp(1.25, -1.15, localU);
          const z = -0.9 + Math.sin(localU * Math.PI) * 2.5;
          propActor.position.set(x, y, z);
          propActor.rotation.set(0.32, -0.55 + localU * 1.1, 0.18);
          propMacroSpin.rotation.z += dt * 14 + velocity * 38;
          trailPoints.visible = true;
          updateTrail(propActor.position, -1, elapsed, envAlpha);
        } else if (activeWin.id === 'helm-flyby') {
          helmActor.visible = true;
          helmActor.scale.setScalar(scaleResponsive);
          const x = THREE.MathUtils.lerp(-spanX * 1.02, spanX * 1.02, localU);
          const y = THREE.MathUtils.lerp(1.1, -1.05, localU) + Math.sin(localU * Math.PI) * 0.2;
          const z = -0.8 + Math.sin(localU * Math.PI) * 2.4;
          helmActor.position.set(x, y, z);
          helmActor.rotation.set(-0.26, -0.65 + localU * 1.35, 0);
          helmSpin.rotation.z = -localU * Math.PI * 1.85;
          trailPoints.visible = true;
          updateTrail(helmActor.position, 1, elapsed, envAlpha);
        } else if (activeWin.id === 'engine-flyby') {
          engineActor.visible = true;
          engineActor.scale.setScalar(scaleResponsive);
          const x = THREE.MathUtils.lerp(spanX * 1.05, -spanX * 1.05, localU);
          const y = THREE.MathUtils.lerp(-1.1, 1.15, localU);
          const z = -1.2 + Math.sin(localU * Math.PI) * 2.6;
          engineActor.position.set(x, y, z);
          engineActor.rotation.set(0.12, -Math.PI * 0.65 + localU * 1.65, 0.14);
          enginePropSpin.rotation.z += dt * 28;
          trailPoints.visible = true;
          updateTrail(engineActor.position, -1, elapsed, envAlpha);
        }

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      } else {
        setBadgeSafe(null);
        if (!wasCleared) {
          renderer.clear();
          wasCleared = true;
        }
        if (Math.abs(targetP - smoothP) > 0.0006) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      }
    };

    function wakeLoop() {
      targetP = readScrollProgress();
      if (rafId === null && !disposed) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    const onResize = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 800;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      wasCleared = false;
      wakeLoop();
    };

    window.addEventListener('scroll', wakeLoop, { passive: true });
    window.addEventListener('resize', onResize);
    wakeLoop();

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', wakeLoop);
      window.removeEventListener('resize', onResize);
      trailGeo.dispose();
      trailMat.dispose();
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      <div ref={mountRef} className="w-full h-full" />

      {activeBadge && (
        <div className="absolute bottom-20 sm:bottom-7 right-4 sm:right-24 px-3.5 py-1.5 rounded-full glass-panel-violet border border-[#A855F7]/60 shadow-[0_0_24px_rgba(168,85,247,0.4)] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#A855F7] animate-ping" />
          <span className="text-[10px] font-mono-tech font-bold uppercase tracking-[0.18em] text-white">
            {activeBadge}
          </span>
        </div>
      )}
    </div>
  );
}
