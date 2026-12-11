import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createContactShadowTexture,
  createRoundedRectShape,
  detectSoftwareGl,
  disposeObject3D,
  scheduleAfterDraw,
  supportsWebGL,
} from './threeUtils';

export interface EcosystemNodeSpec {
  id: string;
  name: string;
  accent: string;
}

interface EcosystemHub3DProps {
  nodes: EcosystemNodeSpec[];
  activeId: string;
  onSelect: (id: string) => void;
  reducedMotion: boolean;
}

const _pulsePoint = new THREE.Vector3();

export function EcosystemHub3D({
  nodes,
  activeId,
  onSelect,
  reducedMotion,
}: EcosystemHub3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(() => supportsWebGL());

  const activeIdRef = useRef(activeId);
  const reducedMotionRef = useRef(reducedMotion);
  const onSelectRef = useRef(onSelect);
  const nodesRef = useRef(nodes);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !supportsWebGL()) {
      setWebglReady(false);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 220);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f9fa);
    scene.fog = new THREE.Fog(0xf8f9fa, 12, 26);

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 45);
    camera.position.set(0, 3.6, 8.8);
    camera.lookAt(0, -0.1, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm key + cool sky fill
    const hemi = new THREE.HemisphereLight(0xeef4ff, 0xe8eaed, 0.95);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf0, 1.4);
    key.position.set(4, 7, 5);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd2e3fc, 0.75);
    rim.position.set(-5, 3, -5);
    scene.add(rim);

    // Grounded contact shadow disc
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(11, 5.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -0.58, 0.2);
    scene.add(shadowPlane);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // =========================================================================
    // CENTRAL DOCPOOL MONOLITH (Composite Multi-Part Group)
    // =========================================================================
    const hubGroup = new THREE.Group();
    hubGroup.position.set(0, 0.2, -0.95);
    worldGroup.add(hubGroup);

    const baseGeo = new THREE.CylinderGeometry(0.95, 1.05, 0.2, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.12,
    });
    const hubBase = new THREE.Mesh(baseGeo, baseMat);
    hubBase.position.y = -0.55;
    hubGroup.add(hubBase);

    const trimRingGeo = new THREE.TorusGeometry(0.98, 0.025, 16, 64);
    const trimRingMat = new THREE.MeshStandardMaterial({
      color: 0x1a73e8,
      roughness: 0.2,
      metalness: 0.75,
    });
    const hubRing = new THREE.Mesh(trimRingGeo, trimRingMat);
    hubRing.rotation.x = Math.PI / 2;
    hubRing.position.y = -0.45;
    hubGroup.add(hubRing);

    const glassShellGeo = new THREE.BoxGeometry(1.12, 1.12, 1.12);
    const glassShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.3 : 1,
      ior: 1.48,
      thickness: 0.9,
      clearcoat: 1.0,
      depthWrite: false,
    });
    const hubShell = new THREE.Mesh(glassShellGeo, glassShellMat);
    hubShell.position.y = 0.18;
    hubShell.renderOrder = 3;
    hubGroup.add(hubShell);

    const innerCluster = new THREE.Group();
    innerCluster.position.y = 0.18;
    hubGroup.add(innerCluster);

    const barShape = createRoundedRectShape(0.28, 0.28, 0.06);
    const barGeo = new THREE.ExtrudeGeometry(barShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    barGeo.center();

    [
      { hex: 0x4285f4, x: -0.19, y: 0.19 },
      { hex: 0xea4335, x: 0.19, y: 0.19 },
      { hex: 0xfbbc04, x: -0.19, y: -0.19 },
      { hex: 0x34a853, x: 0.19, y: -0.19 },
    ].forEach((part) => {
      const m = new THREE.MeshStandardMaterial({
        color: part.hex,
        roughness: 0.26,
        metalness: 0.12,
      });
      const mesh = new THREE.Mesh(barGeo, m);
      mesh.position.set(part.x, part.y, 0);
      innerCluster.add(mesh);
    });

    // =========================================================================
    // 6 DESTINATION PLATFORM NODES ON A SEMICIRCULAR ARC
    // =========================================================================
    const nodeBaseGeo = new THREE.CylinderGeometry(0.46, 0.5, 0.16, 36);
    const nodeCapGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.12, 32);
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.06,
    });

    const hitTargets: THREE.Object3D[] = [];
    const nodeEntries: {
      id: string;
      accent: THREE.Color;
      group: THREE.Group;
      capMat: THREE.MeshStandardMaterial;
      tubeMat: THREE.MeshStandardMaterial;
      curve: THREE.CatmullRomCurve3;
      pulse: THREE.Mesh;
      pulseMat: THREE.MeshStandardMaterial;
      basePos: THREE.Vector3;
    }[] = [];

    const pulseGeo = new THREE.SphereGeometry(0.065, 16, 16);
    const items = nodesRef.current;

    items.forEach((item, idx) => {
      const t = items.length > 1 ? idx / (items.length - 1) : 0.5;
      const angle = THREE.MathUtils.lerp(-Math.PI * 0.42, Math.PI * 0.42, t);
      const radiusX = 4.05;
      const radiusZ = 2.45;
      const x = Math.sin(angle) * radiusX;
      const z = -0.75 + Math.cos(angle) * radiusZ;
      const basePos = new THREE.Vector3(x, -0.42, z);

      const grp = new THREE.Group();
      grp.position.copy(basePos);
      grp.userData.nodeId = item.id;
      worldGroup.add(grp);

      const plinth = new THREE.Mesh(nodeBaseGeo, ceramicMat);
      plinth.userData.nodeId = item.id;
      plinth.layers.enable(1);
      grp.add(plinth);
      hitTargets.push(plinth);

      const accentColor = new THREE.Color(item.accent);
      const capMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        roughness: 0.3,
        metalness: 0.25,
      });
      const cap = new THREE.Mesh(nodeCapGeo, capMat);
      cap.position.y = 0.12;
      cap.userData.nodeId = item.id;
      cap.layers.enable(1);
      grp.add(cap);
      hitTargets.push(cap);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.1, -0.95),
        new THREE.Vector3(x * 0.52, 0.55, (-0.95 + z) * 0.5),
        new THREE.Vector3(x, -0.28, z),
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.024, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0xdadce0,
        roughness: 0.35,
        metalness: 0.1,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      worldGroup.add(tube);

      const pulseMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.45,
        roughness: 0.2,
      });
      const pulse = new THREE.Mesh(pulseGeo, pulseMat);
      worldGroup.add(pulse);

      nodeEntries.push({
        id: item.id,
        accent: accentColor,
        group: grp,
        capMat,
        tubeMat,
        curve,
        pulse,
        pulseMat,
        basePos,
      });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on layer 1 for direct click-to-select on any 3D platform node
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();

    const onClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const nodeId = hits[0].object.userData.nodeId as string | undefined;
        if (nodeId) onSelectRef.current(nodeId);
      }
    };
    renderer.domElement.addEventListener('click', onClick);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    const onContextRestored = () => setWebglReady(true);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 200);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const inactiveTubeColor = new THREE.Color(0xdadce0);
    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const reduce = reducedMotionRef.current;
      const currentActive = activeIdRef.current;

      if (!reduce) {
        innerCluster.rotation.y = elapsed * 0.45;
        hubShell.rotation.y = elapsed * 0.18;
      }

      let targetCamX = 0;

      nodeEntries.forEach((entry, idx) => {
        const isActive = entry.id === currentActive;
        if (isActive) {
          targetCamX = entry.basePos.x * 0.22;
        }

        const targetY = entry.basePos.y + (isActive ? 0.26 : 0);
        entry.group.position.y = THREE.MathUtils.damp(entry.group.position.y, targetY, 6.5, delta);

        const targetScale = isActive ? 1.14 : 0.96;
        const s = THREE.MathUtils.damp(entry.group.scale.x, targetScale, 6.5, delta);
        entry.group.scale.set(s, s, s);

        entry.tubeMat.color.lerp(isActive ? entry.accent : inactiveTubeColor, Math.min(1, delta * 8));

        entry.pulse.visible = isActive;
        if (isActive) {
          const t = reduce ? 0.5 : (elapsed * 0.65 + idx * 0.1) % 1;
          entry.curve.getPointAt(t, _pulsePoint);
          entry.pulse.position.copy(_pulsePoint);
        }
      });

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        reduce ? 0 : targetCamX,
        4.0,
        delta
      );
      camera.lookAt(0, -0.1, 0);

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
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('click', onClick);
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
    return null;
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D map showing DocPool connected to six application surfaces"
      className="w-full h-[220px] sm:h-[260px] rounded-2xl overflow-hidden border border-[#E8EAED] cursor-pointer"
    />
  );
}
