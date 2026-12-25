import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Single shared WebGL viewport rendering clean, NON-OVERLAPPING 3D documentary worlds:
 *  - Chapter 2 (The Roots): roots_terrain.glb
 *  - Chapter 3 (1987 Foundation): foundation_1987.glb
 *  - Chapter 4 (Leadership & EV): ev_powertrain.glb (scroll-scrubbed exploded view!)
 *  - Chapter 5 (Vision 2035): vision_2035.glb
 *
 * CRITICAL FIX: Only ONE world is ever visible at a time, with a smooth cinema
 * dip-to-black / fog crossfade between scenes so geometry NEVER collides, clips,
 * or sinks through another scene's floor (eliminating the 1987/terrain overlap).
 */
const PLATE_MAP = [
  { id: 0, src: "/leadership-journey/renders/portrait_stage.webp" },
  { id: 1, src: "/leadership-journey/renders/roots_hero.webp" },
  { id: 2, src: "/leadership-journey/renders/workshop_1987.webp" },
  { id: 3, src: "/leadership-journey/renders/modern_plant.webp" },
  { id: 4, src: "/leadership-journey/renders/vision_2035.webp" },
  { id: 5, src: "/leadership-journey/company/team_hq.webp" },
  { id: 6, src: "/leadership-journey/renders/portrait_stage.webp" },
];

export default function JourneyStage3D({ activeChapter, progressRef, webglOk, reducedMotion, lowPower }) {
  const canvasRef = useRef(null);
  const fadeVeilRef = useRef(null);

  useEffect(() => {
    if (!webglOk || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !lowPower,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.0 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07090d, 0.022);

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 140);
    camera.position.set(0, 2.2, 10);

    const hemi = new THREE.HemisphereLight(0x9bc0f0, 0x221b14, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffd496, 2.8);
    keyLight.position.set(7, 11, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4c88ff, 1.9);
    rimLight.position.set(-9, 6, -6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffe0b0, 1.1);
    fillLight.position.set(-6, 3, 9);
    scene.add(fillLight);

    const goldAccent = new THREE.PointLight(0xf5be62, 2.4, 28);
    goldAccent.position.set(4, 3.8, 5);
    scene.add(goldAccent);

    // Subtle floating golden motes
    const moteCount = lowPower ? 90 : 180;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 28;
      motePos[i * 3 + 1] = Math.random() * 14 - 3;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xeec478,
      size: 0.06,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Each GLB sits inside its own isolated Group — NEVER rendered simultaneously!
    const rootsGroup = new THREE.Group();
    const foundGroup = new THREE.Group();
    const evGroup = new THREE.Group();
    const visionGroup = new THREE.Group();
    [rootsGroup, foundGroup, evGroup, visionGroup].forEach((g) => {
      g.visible = false;
      scene.add(g);
    });

    const evParts = {};
    const evBaseX = {};
    const loader = new GLTFLoader();
    let disposed = false;

    const loadModel = (url, group, onLoaded) => {
      loader.load(
        url,
        (gltf) => {
          if (disposed) return;
          const root = gltf.scene;
          root.traverse((obj) => {
            if (obj.isMesh && obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => {
                if ("envMapIntensity" in m) m.envMapIntensity = 1.25;
                if (m.metalness > 0.7 && m.roughness < 0.25) m.roughness = 0.24;
              });
            }
          });
          group.add(root);
          if (onLoaded) onLoaded(root);
        },
        undefined,
        () => {}
      );
    };

    // Position every model cleanly above floor and framed to the OPEN side opposite its text panel!
    loadModel("/leadership-journey/models/roots_terrain.glb", rootsGroup, (root) => {
      root.scale.setScalar(0.72);
      // Shifted slightly RIGHT so it shines cleanly beside Chapter 2's LEFT card
      root.position.set(2.8, -0.8, 0.0);
    });

    loadModel("/leadership-journey/models/foundation_1987.glb", foundGroup, (root) => {
      root.scale.setScalar(0.76);
      // Shifted clearly LEFT & ELEVATED so the entire "1987" stands proud beside Chapter 3's RIGHT card!
      root.position.set(-2.5, -1.15, -0.4);
    });

    loadModel("/leadership-journey/models/ev_powertrain.glb", evGroup, (root) => {
      root.scale.setScalar(1.32);
      // Shifted clearly RIGHT beside Chapter 4's LEFT card
      root.position.set(3.2, -1.15, 0.0);
      const partNames = [
        "end_cap_rear",
        "stator_core",
        "stator_copper",
        "rotor_shaft",
        "rotor_drum",
        "rotor_ring_glow",
        "end_cap_front",
        "gear_ring",
        "gear_ring_body",
        "brake_rotor",
        "brake_hat",
        "brake_caliper",
      ];
      root.traverse((child) => {
        if (partNames.includes(child.name)) {
          evParts[child.name] = child;
          evBaseX[child.name] = child.position.x;
        }
      });
    });

    loadModel("/leadership-journey/models/vision_2035.glb", visionGroup, (root) => {
      root.scale.setScalar(0.84);
      root.position.set(0, -1.7, -2.5);
    });

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    let lastSceneKey = -1;
    const camPos = new THREE.Vector3(0, 2.2, 10);
    const camTarget = new THREE.Vector3(0, 0.6, 0);
    const desiredPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    let raf = 0;
    const t0 = performance.now();
    const animate = (now) => {
      raf = requestAnimationFrame(animate);
      const t = (now - t0) * 0.001;
      const p = Math.max(0, Math.min(1, progressRef?.current ?? 0));

      // Exact chapter slot across 7 chapters (0..6)
      const f = p * 7;
      const ch = Math.min(6, Math.floor(f));
      const local = Math.max(0, Math.min(1, f - ch));

      // Cinema dip-to-black near exact chapter cuts (smooth zero-collision transitions!)
      const edgeDist = Math.min(local, 1 - local);
      const cutFade = ch === 0 && local < 0.5 ? 0 : ch === 6 && local > 0.5 ? 0 : Math.max(0, 1 - edgeDist / 0.14);
      if (fadeVeilRef.current) {
        fadeVeilRef.current.style.opacity = (cutFade * 0.72).toFixed(3);
      }

      // MUTUALLY EXCLUSIVE scene visibility — NEVER two 3D worlds colliding!
      rootsGroup.visible = ch === 1;
      foundGroup.visible = ch === 2;
      evGroup.visible = ch === 3;
      visionGroup.visible = ch === 4;

      // Instant clean camera snap when crossing a scene cut (zero flying through geometry!)
      const snap = ch !== lastSceneKey;
      lastSceneKey = ch;

      motes.rotation.y = t * 0.018 + p * 0.8;
      motes.position.y = Math.sin(t * 0.18) * 0.3;

      if (ch === 1) {
        // Chapter 2: smooth aerial glide across Faridabad -> Mathura/Barsana -> Rudrapur
        desiredPos.set(
          THREE.MathUtils.lerp(-0.8, 5.2, local),
          THREE.MathUtils.lerp(6.8, 5.4, local),
          THREE.MathUtils.lerp(11.0, 8.6, local)
        );
        desiredTarget.set(2.4, 0.2, 0.0);
        rootsGroup.rotation.y = (local - 0.5) * 0.26 + Math.sin(t * 0.2) * 0.025;
      } else if (ch === 2) {
        // Chapter 3: clean unobstructed front-3/4 view of monumental 1987 on plinth!
        desiredPos.set(
          THREE.MathUtils.lerp(-3.8, -0.4, local),
          THREE.MathUtils.lerp(2.3, 1.55, local),
          THREE.MathUtils.lerp(11.2, 8.8, local)
        );
        desiredTarget.set(-2.2, 0.45, -0.4);
        foundGroup.rotation.y = THREE.MathUtils.lerp(0.18, -0.06, local);
      } else if (ch === 3) {
        // Chapter 4: EV powertrain orbit + real-time scroll-scrubbed exploded view!
        const angle = THREE.MathUtils.lerp(-0.55, 0.35, local);
        desiredPos.set(Math.sin(angle) * 8.4 + 2.2, 2.25, Math.cos(angle) * 8.4);
        desiredTarget.set(3.0, 0.4, 0.0);

        const explode = Math.sin(Math.min(1, local * 1.1) * Math.PI * 0.9);
        const offsets = {
          end_cap_rear: -0.95 * explode,
          stator_core: -0.32 * explode,
          stator_copper: -0.25 * explode,
          rotor_shaft: 0.12 * explode,
          rotor_drum: 0.08 * explode,
          rotor_ring_glow: 0.08 * explode,
          end_cap_front: 0.72 * explode,
          gear_ring: 1.15 * explode,
          gear_ring_body: 1.15 * explode,
          brake_rotor: 1.62 * explode,
          brake_hat: 1.62 * explode,
          brake_caliper: 1.62 * explode,
        };
        for (const [k, dx] of Object.entries(offsets)) {
          if (evParts[k] && evBaseX[k] !== undefined) {
            evParts[k].position.x = evBaseX[k] + dx;
          }
        }
        if (evParts.rotor_drum) evParts.rotor_drum.rotation.x = t * 0.85;
        if (evParts.gear_ring) evParts.gear_ring.rotation.x = -t * 0.45;
      } else if (ch === 4) {
        // Chapter 5: soaring glide into Vision 2035 atrium
        desiredPos.set(0, THREE.MathUtils.lerp(2.4, 1.45, local), THREE.MathUtils.lerp(14.0, 8.8, local));
        desiredTarget.set(0, 1.0, -2.5);
        visionGroup.rotation.y = Math.sin(t * 0.16) * 0.025;
      } else {
        desiredPos.set(0, 1.8, 10.5);
        desiredTarget.set(0, 0.5, 0);
      }

      if (snap) {
        camPos.copy(desiredPos);
        camTarget.copy(desiredTarget);
      } else {
        camPos.lerp(desiredPos, 0.09);
        camTarget.lerp(desiredTarget, 0.09);
      }
      camera.position.copy(camPos);
      camera.lookAt(camTarget);

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleResize);
      moteGeo.dispose();
      moteMat.dispose();
      renderer.dispose();
    };
  }, [webglOk, reducedMotion, lowPower, progressRef]);

  const showFallbackPlates = !webglOk || reducedMotion;

  return (
    <div className="tj-stage-wrap" aria-hidden="true">
      <div className="tj-plate-stack">
        {PLATE_MAP.map((plate) => (
          <img
            key={plate.id}
            src={plate.src}
            alt=""
            loading={plate.id <= 1 ? "eager" : "lazy"}
            className={`tj-plate ${showFallbackPlates ? "is-fallback" : ""} ${
              activeChapter === plate.id ? "is-active" : ""
            }`}
          />
        ))}
      </div>

      {webglOk && !reducedMotion && <canvas ref={canvasRef} className="tj-canvas" />}

      <div ref={fadeVeilRef} className="tj-cut-veil" />
      <div className="tj-stage-vignette" />
      <div className="tj-grain" />
    </div>
  );
}
