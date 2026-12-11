import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createCardFaceTexture,
  createContactShadowTexture,
  createRoundedRectShape,
  detectSoftwareGl,
  disposeObject3D,
  scheduleAfterDraw,
  supportsWebGL,
} from './threeUtils';

export interface PrismSourceConfig {
  id: string;
  label: string;
  filename: string;
  accent: string;
  outputs: { format: string; accent: string }[];
}

interface DocPoolPrism3DProps {
  source: PrismSourceConfig;
  reducedMotion: boolean;
}

// Module-level reusable vectors (zero GC in render loop)
const _pulsePos = new THREE.Vector3();

export function DocPoolPrism3D({ source, reducedMotion }: DocPoolPrism3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(() => supportsWebGL());

  // Mutable ref to sync React prop changes into the stable Three.js scene without remounting
  const sourceRef = useRef(source);
  const reducedMotionRef = useRef(reducedMotion);
  const updateTexturesRef = useRef<((next: PrismSourceConfig) => void) | null>(null);
  const transitionKickRef = useRef(0);

  useEffect(() => {
    sourceRef.current = source;
    transitionKickRef.current = 1;
    updateTexturesRef.current?.(source);
  }, [source]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !supportsWebGL()) {
      setWebglReady(false);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f9fa);
    scene.fog = new THREE.Fog(0xf8f9fa, 12, 24);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 1.35, 8.2);
    camera.lookAt(0, 0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Studio environment map via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0xeef4ff, 0xe8eaed, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.45);
    keyLight.position.set(4.5, 6.5, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd2e3fc, 0.85);
    rimLight.position.set(-5, 3.2, -4.5);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Soft studio contact shadow plane grounded beneath the assembly
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(8.8, 3.6);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.32, 0);
    scene.add(shadowPlane);

    // Master stage group for subtle pointer parallax
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // =========================================================================
    // 1. LEFT: COMPOSITE 3D SOURCE DOCUMENT SLAB (Multi-part Group)
    // =========================================================================
    const sourceGroup = new THREE.Group();
    sourceGroup.position.set(-2.55, 0.05, 0.15);
    sourceGroup.rotation.y = 0.32;
    stageGroup.add(sourceGroup);

    const cardShape = createRoundedRectShape(1.38, 1.72, 0.14);
    const cardBodyGeo = new THREE.ExtrudeGeometry(cardShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 4,
    });
    cardBodyGeo.center();

    const ceramicWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.04,
    });

    const sourceBodyMesh = new THREE.Mesh(cardBodyGeo, ceramicWhiteMat);
    sourceBodyMesh.castShadow = !isSoftwareGl;
    sourceGroup.add(sourceBodyMesh);

    // Brushed aluminum side spine trim
    const spineGeo = new THREE.BoxGeometry(0.06, 1.54, 0.13);
    const brushedMetalMat = new THREE.MeshStandardMaterial({
      color: 0xdadce0,
      roughness: 0.22,
      metalness: 0.85,
    });
    const sourceSpine = new THREE.Mesh(spineGeo, brushedMetalMat);
    sourceSpine.position.set(-0.69, 0, 0);
    sourceGroup.add(sourceSpine);

    // Front textured face plane
    const faceGeo = new THREE.PlaneGeometry(1.26, 1.58);
    const initialSourceTex = createCardFaceTexture(
      sourceRef.current.label,
      sourceRef.current.filename,
      sourceRef.current.accent,
      maxAniso,
      true
    );
    const sourceFaceMat = new THREE.MeshStandardMaterial({
      map: initialSourceTex,
      roughness: 0.42,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const sourceFaceMesh = new THREE.Mesh(faceGeo, sourceFaceMat);
    sourceFaceMesh.position.set(0, 0, 0.068);
    sourceGroup.add(sourceFaceMesh);

    // =========================================================================
    // 2. CENTER: DOCPOOL ARCHITECTURAL CORE PRISM (Composite 7-Part Group)
    // =========================================================================
    const coreGroup = new THREE.Group();
    coreGroup.position.set(-0.15, 0.05, 0.1);
    stageGroup.add(coreGroup);

    // Outer optical housing
    const housingGeo = new THREE.BoxGeometry(1.36, 1.36, 1.36);
    const housingMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.3 : 1,
      ior: 1.48,
      thickness: 1.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
    });
    const coreHousing = new THREE.Mesh(housingGeo, housingMat);
    coreHousing.renderOrder = 4;
    coreGroup.add(coreHousing);

    // Precision aluminum edge frame around the optical cube
    const frameEdges = new THREE.EdgesGeometry(housingGeo);
    const frameMat = new THREE.LineBasicMaterial({ color: 0xb0c4de, transparent: true, opacity: 0.7 });
    const coreFrame = new THREE.LineSegments(frameEdges, frameMat);
    coreGroup.add(coreFrame);

    // Machined brushed-steel pedestal ring underneath the cube
    const ringGeo = new THREE.TorusGeometry(0.92, 0.032, 16, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x1a73e8,
      roughness: 0.25,
      metalness: 0.72,
    });
    const orbitRing = new THREE.Mesh(ringGeo, ringMat);
    orbitRing.rotation.x = Math.PI / 2.25;
    coreGroup.add(orbitRing);

    // 4-part Google-palette DocPool inner blocks inside the optical housing
    const innerBlocksGroup = new THREE.Group();
    coreGroup.add(innerBlocksGroup);

    const blockShape = createRoundedRectShape(0.36, 0.36, 0.08);
    const blockGeo = new THREE.ExtrudeGeometry(blockShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    blockGeo.center();

    const coreColors = [
      { hex: 0x4285f4, pos: [-0.23, 0.23, 0.04] },
      { hex: 0xea4335, pos: [0.23, 0.23, -0.04] },
      { hex: 0xfbbc04, pos: [-0.23, -0.23, -0.04] },
      { hex: 0x34a853, pos: [0.23, -0.23, 0.04] },
    ];

    coreColors.forEach((b) => {
      const mat = new THREE.MeshStandardMaterial({
        color: b.hex,
        roughness: 0.24,
        metalness: 0.12,
      });
      const blockMesh = new THREE.Mesh(blockGeo, mat);
      blockMesh.position.set(b.pos[0], b.pos[1], b.pos[2]);
      innerBlocksGroup.add(blockMesh);
    });

    // =========================================================================
    // 3. RIGHT: 4 FANNED 3D OUTPUT REPRESENTATION PLATES
    // =========================================================================
    const outCardShape = createRoundedRectShape(0.86, 1.06, 0.1);
    const outCardGeo = new THREE.ExtrudeGeometry(outCardShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 3,
    });
    outCardGeo.center();

    const outFaceGeo = new THREE.PlaneGeometry(0.76, 0.96);

    const outputLayout = [
      { x: 2.25, y: 0.92, z: -0.25, ry: -0.28 },
      { x: 2.68, y: 0.32, z: 0.16, ry: -0.34 },
      { x: 2.68, y: -0.36, z: 0.24, ry: -0.34 },
      { x: 2.22, y: -0.94, z: -0.18, ry: -0.28 },
    ];

    const outputGroups: THREE.Group[] = [];
    const outputFaceMats: THREE.MeshStandardMaterial[] = [];
    const outputTrimMats: THREE.MeshStandardMaterial[] = [];
    const outCurves: THREE.CatmullRomCurve3[] = [];

    const conduitMat = new THREE.MeshStandardMaterial({
      color: 0xd2e3fc,
      roughness: 0.3,
      metalness: 0.15,
      transparent: true,
      opacity: 0.85,
    });

    // Input conduit from Source → Core
    const inputCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.85, 0.05, 0.15),
      new THREE.Vector3(-1.32, 0.18, 0.22),
      new THREE.Vector3(-0.82, 0.05, 0.1),
    ]);
    const inputTubeGeo = new THREE.TubeGeometry(inputCurve, 24, 0.022, 8, false);
    const inputTube = new THREE.Mesh(inputTubeGeo, conduitMat);
    stageGroup.add(inputTube);

    const trimGeo = new THREE.BoxGeometry(0.74, 0.055, 0.09);

    outputLayout.forEach((slot, idx) => {
      const outData = sourceRef.current.outputs[idx] ?? { format: 'PDF', accent: '#1A73E8' };

      const grp = new THREE.Group();
      grp.position.set(slot.x, slot.y, slot.z);
      grp.rotation.y = slot.ry;
      stageGroup.add(grp);
      outputGroups.push(grp);

      const body = new THREE.Mesh(outCardGeo, ceramicWhiteMat);
      body.castShadow = !isSoftwareGl;
      grp.add(body);

      const trimMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(outData.accent),
        roughness: 0.3,
        metalness: 0.2,
      });
      outputTrimMats.push(trimMat);
      const trim = new THREE.Mesh(trimGeo, trimMat);
      trim.position.set(0, 0.52, 0);
      grp.add(trim);

      const tex = createCardFaceTexture(outData.format, 'Ready', outData.accent, maxAniso, false);
      const fMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.45,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      outputFaceMats.push(fMat);

      const face = new THREE.Mesh(outFaceGeo, fMat);
      face.position.set(0, 0, 0.045);
      grp.add(face);

      // Curved conduit from Core → Output plate
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.55, 0.05, 0.1),
        new THREE.Vector3(1.32, slot.y * 0.55, (0.1 + slot.z) * 0.5 + 0.18),
        new THREE.Vector3(slot.x - 0.42, slot.y, slot.z),
      ]);
      outCurves.push(curve);

      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.018, 8, false);
      const tube = new THREE.Mesh(tubeGeo, conduitMat);
      stageGroup.add(tube);
    });

    // Traveling data pulse spheres along conduits
    const pulseGeo = new THREE.SphereGeometry(0.052, 16, 16);
    const inputPulseMat = new THREE.MeshStandardMaterial({
      color: 0x1a73e8,
      emissive: 0x1a73e8,
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.1,
    });
    const inputPulse = new THREE.Mesh(pulseGeo, inputPulseMat);
    stageGroup.add(inputPulse);

    const outPulses: THREE.Mesh[] = outputLayout.map((_, idx) => {
      const outData = sourceRef.current.outputs[idx] ?? { format: 'PDF', accent: '#1A73E8' };
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(outData.accent),
        emissive: new THREE.Color(outData.accent),
        emissiveIntensity: 0.3,
        roughness: 0.2,
        metalness: 0.1,
      });
      const mesh = new THREE.Mesh(pulseGeo, mat);
      stageGroup.add(mesh);
      return mesh;
    });

    // Dynamic texture updater when React switches source file type
    updateTexturesRef.current = (next: PrismSourceConfig) => {
      const nextSourceTex = createCardFaceTexture(
        next.label,
        next.filename,
        next.accent,
        maxAniso,
        true
      );
      if (sourceFaceMat.map) sourceFaceMat.map.dispose();
      sourceFaceMat.map = nextSourceTex;
      sourceFaceMat.needsUpdate = true;

      next.outputs.forEach((out, idx) => {
        const fMat = outputFaceMats[idx];
        const tMat = outputTrimMats[idx];
        const pMesh = outPulses[idx];
        if (fMat) {
          const nextTex = createCardFaceTexture(out.format, 'Ready', out.accent, maxAniso, false);
          if (fMat.map) fMat.map.dispose();
          fMat.map = nextTex;
          fMat.needsUpdate = true;
        }
        if (tMat) {
          tMat.color.set(out.accent);
        }
        if (pMesh) {
          const pm = pMesh.material as THREE.MeshStandardMaterial;
          pm.color.set(out.accent);
          pm.emissive.set(out.accent);
        }
      });
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Gentle pointer parallax
    const pointerTarget = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const onPointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // WebGL context loss safety
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglReady(false);
    };
    const onContextRestored = () => {
      setWebglReady(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 240);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation loop with software-WebGL pacing & reduced-motion support
    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const reduce = reducedMotionRef.current;

      // Smooth transition spring kick when user switches file type
      transitionKickRef.current = THREE.MathUtils.damp(transitionKickRef.current, 0, 5.5, delta);
      const kick = transitionKickRef.current;

      // Subtle parallax damping
      stageGroup.rotation.y = THREE.MathUtils.damp(
        stageGroup.rotation.y,
        reduce ? 0 : pointerTarget.x * 0.14,
        4.5,
        delta
      );
      stageGroup.rotation.x = THREE.MathUtils.damp(
        stageGroup.rotation.x,
        reduce ? 0 : pointerTarget.y * 0.08,
        4.5,
        delta
      );

      // Gentle architectural motion
      if (!reduce) {
        sourceGroup.position.y = 0.05 + Math.sin(elapsed * 1.4) * 0.06;
        sourceGroup.rotation.y = 0.32 + Math.sin(elapsed * 0.9) * 0.05 + kick * 0.35;

        coreGroup.rotation.y = elapsed * 0.32 + kick * 0.4;
        innerBlocksGroup.rotation.x = Math.sin(elapsed * 0.7) * 0.18;
        orbitRing.rotation.z = elapsed * 0.45;

        // Traveling luminous pulses
        const tIn = (elapsed * 0.48) % 1;
        inputCurve.getPointAt(tIn, _pulsePos);
        inputPulse.position.copy(_pulsePos);

        outputGroups.forEach((grp, idx) => {
          const slot = outputLayout[idx];
          grp.position.y = slot.y + Math.sin(elapsed * 1.4 + idx * 0.7) * 0.045;
          grp.position.x = slot.x + kick * 0.18;
          const tOut = (elapsed * 0.48 + 0.35 + idx * 0.12) % 1;
          outCurves[idx].getPointAt(tOut, _pulsePos);
          outPulses[idx].position.copy(_pulsePos);
        });
      } else {
        inputCurve.getPointAt(0.5, _pulsePos);
        inputPulse.position.copy(_pulsePos);
        outCurves.forEach((curve, idx) => {
          curve.getPointAt(0.5, _pulsePos);
          outPulses[idx].position.copy(_pulsePos);
        });
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      updateTexturesRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      envTarget.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglReady) {
    return (
      <div className="h-[290px] sm:h-[330px] rounded-2xl bg-white border border-[#DADCE0] flex items-center justify-center p-6 text-center">
        <div className="space-y-2">
          <p className="text-[15px] font-medium text-[#202124]">{source.filename}</p>
          <p className="text-[13px] text-[#5F6368]">
            Transforms instantly into {source.outputs.map((o) => o.format).join(' · ')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label={`Interactive 3D view of ${source.filename} transforming into ${source.outputs.map((o) => o.format).join(', ')}`}
      className="w-full h-[290px] sm:h-[330px] rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing"
    />
  );
}
